import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const prisma = new PrismaClient();
const router = Router();

router.use(authMiddleware);
router.use(requireRole('VENDEDOR', 'ADMIN'));

async function siguienteNumeroVenta() {
  const last = await prisma.venta.findFirst({ orderBy: { createdAt: 'desc' }, select: { numero: true } });
  const n = last ? parseInt(last.numero.replace('V-', ''), 10) + 1 : 1;
  return `V-${String(n).padStart(4, '0')}`;
}

// Listar ventas
router.get('/', async (req, res, next) => {
  try {
    const { desde, hasta, clienteId } = req.query;
    const where = {};
    if (desde || hasta) {
      where.createdAt = {};
      if (desde) where.createdAt.gte = new Date(desde);
      if (hasta) where.createdAt.lte = new Date(hasta);
    }
    if (clienteId) where.clienteId = clienteId;

    const ventas = await prisma.venta.findMany({
      where,
      include: {
        cliente: { select: { id: true, nombres: true, apellidos: true, cedula: true } },
        vendedor: { select: { id: true, nombres: true, apellidos: true } },
        items: { include: { producto: { select: { id: true, codigo: true, nombre: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(ventas);
  } catch (e) {
    next(e);
  }
});

// Crear venta (POS) y descontar stock + kardex
router.post('/', async (req, res, next) => {
  try {
    const { clienteId, items, tipoPago, descuento = 0, observaciones } = req.body;
    if (!items?.length) return res.status(400).json({ error: 'Items requeridos' });

    const vendedorId = req.user.empleado.id;
    let subtotal = 0;
    const itemsConPrecio = [];

    for (const it of items) {
      const prod = await prisma.producto.findUnique({ where: { id: it.productoId } });
      if (!prod) return res.status(400).json({ error: `Producto ${it.productoId} no encontrado` });
      if (prod.stock < it.cantidad) {
        return res.status(400).json({ error: `Stock insuficiente para ${prod.nombre}. Disponible: ${prod.stock}` });
      }
      const precio = Number(prod.precioVenta);
      const st = precio * it.cantidad;
      subtotal += st;
      itemsConPrecio.push({ productoId: prod.id, cantidad: it.cantidad, precioUnitario: precio, subtotal: st });
    }

    const total = Math.max(0, subtotal - Number(descuento));
    const numero = await siguienteNumeroVenta();

    const venta = await prisma.$transaction(async (tx) => {
      const v = await tx.venta.create({
        data: {
          numero,
          clienteId: clienteId || null,
          vendedorId,
          subtotal,
          descuento: Number(descuento),
          total,
          tipoPago: tipoPago || 'EFECTIVO',
          observaciones,
          items: {
            create: itemsConPrecio.map((i) => ({
              productoId: i.productoId,
              cantidad: i.cantidad,
              precioUnitario: i.precioUnitario,
              subtotal: i.subtotal,
            })),
          },
        },
        include: {
          items: { include: { producto: true } },
          cliente: true,
          vendedor: true,
        },
      });

      for (const it of itemsConPrecio) {
        const prod = await tx.producto.findUnique({ where: { id: it.productoId } });
        const stockAnterior = prod.stock;
        const stockNuevo = stockAnterior - it.cantidad;
        await tx.producto.update({ where: { id: it.productoId }, data: { stock: stockNuevo } });
        await tx.movimientoInventario.create({
          data: {
            productoId: it.productoId,
            tipo: 'SALIDA',
            cantidad: -it.cantidad,
            stockAnterior,
            stockNuevo,
            motivo: 'venta',
            referencia: v.id,
            usuarioId: req.user.id,
          },
        });
      }
      return v;
    });

    res.status(201).json(venta);
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const v = await prisma.venta.findUnique({
      where: { id: req.params.id },
      include: {
        cliente: true,
        vendedor: true,
        items: { include: { producto: true } },
      },
    });
    if (!v) return res.status(404).json({ error: 'Venta no encontrada' });
    res.json(v);
  } catch (e) {
    next(e);
  }
});

export default router;
