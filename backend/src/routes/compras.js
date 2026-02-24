import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const prisma = new PrismaClient();
const router = Router();

async function siguienteNumeroOrden() {
  const last = await prisma.ordenCompra.findFirst({ orderBy: { createdAt: 'desc' }, select: { numero: true } });
  const n = last ? parseInt(last.numero.replace('OC-', ''), 10) + 1 : 1;
  return `OC-${String(n).padStart(4, '0')}`;
}

router.use(authMiddleware);

// Listar órdenes (admin)
router.get('/', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const ordenes = await prisma.ordenCompra.findMany({
      include: { proveedor: true, items: { include: { producto: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(ordenes);
  } catch (e) {
    next(e);
  }
});

// Crear orden de compra
router.post('/', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { proveedorId, items, observaciones } = req.body;
    if (!proveedorId || !items?.length) return res.status(400).json({ error: 'proveedorId e items requeridos' });

    let total = 0;
    const itemsData = [];
    for (const it of items) {
      const prod = await prisma.producto.findUnique({ where: { id: it.productoId } });
      if (!prod) return res.status(400).json({ error: `Producto ${it.productoId} no encontrado` });
      const precio = Number(it.precioUnitario || prod.precioCosto || 0);
      const st = precio * it.cantidad;
      total += st;
      itemsData.push({
        productoId: prod.id,
        cantidad: it.cantidad,
        precioUnitario: precio,
        subtotal: st,
      });
    }

    const numero = await siguienteNumeroOrden();
    const orden = await prisma.ordenCompra.create({
      data: {
        numero,
        proveedorId,
        total,
        observaciones,
        items: { create: itemsData },
      },
      include: { proveedor: true, items: { include: { producto: true } } },
    });
    res.status(201).json(orden);
  } catch (e) {
    next(e);
  }
});

// Registrar factura proveedor (y marcar recibido si aplica)
router.patch('/:id/factura', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { facturaNumero, facturaFecha } = req.body;
    const orden = await prisma.ordenCompra.update({
      where: { id: req.params.id },
      data: { facturaNumero, facturaFecha: facturaFecha ? new Date(facturaFecha) : null },
      include: { proveedor: true, items: { include: { producto: true } } },
    });
    res.json(orden);
  } catch (e) {
    next(e);
  }
});

// Recepción de mercadería: actualizar stock y kardex
router.post('/:id/recepcion', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const ordenId = req.params.id;
    const { items } = req.body; // [{ itemOrdenCompraId, cantidadRecibida }, ...]

    const orden = await prisma.ordenCompra.findUnique({
      where: { id: ordenId },
      include: { items: true },
    });
    if (!orden) return res.status(404).json({ error: 'Orden no encontrada' });
    // Obligación de comprobantes: factura requerida antes de recepción
    if (!orden.facturaNumero?.trim()) return res.status(400).json({ error: 'Debe registrar el número de factura del proveedor antes de recibir la mercadería.' });

    const recepcion = await prisma.$transaction(async (tx) => {
      const rec = await tx.recepcionMercaderia.create({
        data: {
          ordenCompraId: ordenId,
          observaciones: req.body.observaciones,
          items: {
            create: (items || orden.items).map((i) => {
              const itemOrden = orden.items.find((x) => x.id === (i.itemOrdenCompraId || i.id));
              const cant = i.cantidadRecibida ?? itemOrden.cantidad;
              return {
                itemOrdenCompraId: itemOrden.id,
                productoId: itemOrden.productoId,
                cantidadRecibida: cant,
                lote: i.lote?.trim() || null,
                fechaCaducidad: i.fechaCaducidad ? new Date(i.fechaCaducidad) : null,
              };
            }),
          },
        },
        include: { items: true },
      });

      for (const it of rec.items) {
        const itemOrden = orden.items.find((x) => x.id === it.itemOrdenCompraId);
        const cantidadRecibida = it.cantidadRecibida;
        const prod = await tx.producto.findUnique({ where: { id: it.productoId } });
        const stockAnterior = prod.stock;
        const stockNuevo = stockAnterior + cantidadRecibida;

        await tx.producto.update({ where: { id: it.productoId }, data: { stock: stockNuevo } });
        await tx.itemOrdenCompra.update({
          where: { id: it.itemOrdenCompraId },
          data: { cantidadRecibida: itemOrden.cantidadRecibida + cantidadRecibida },
        });
        await tx.movimientoInventario.create({
          data: {
            productoId: it.productoId,
            tipo: 'ENTRADA',
            cantidad: cantidadRecibida,
            stockAnterior,
            stockNuevo,
            motivo: 'compra',
            referencia: ordenId,
            usuarioId: req.user.id,
          },
        });
      }

      const totalRecibido = rec.items.every((ir) => {
        const io = orden.items.find((x) => x.id === ir.itemOrdenCompraId);
        return (io.cantidadRecibida + ir.cantidadRecibida) >= io.cantidad;
      });
      await tx.ordenCompra.update({
        where: { id: ordenId },
        data: {
          estado: totalRecibido ? 'RECIBIDA' : 'PARCIAL',
          recibidoAt: totalRecibido ? new Date() : undefined,
        },
      });

      return rec;
    });

    const updated = await prisma.ordenCompra.findUnique({
      where: { id: ordenId },
      include: { proveedor: true, items: { include: { producto: true } }, recepciones: { include: { items: true } } },
    });
    res.status(201).json(updated);
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const orden = await prisma.ordenCompra.findUnique({
      where: { id: req.params.id },
      include: { proveedor: true, items: { include: { producto: true } }, recepciones: { include: { items: true } } },
    });
    if (!orden) return res.status(404).json({ error: 'Orden no encontrada' });
    res.json(orden);
  } catch (e) {
    next(e);
  }
});

export default router;
