import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const prisma = new PrismaClient();
const router = Router();

async function siguienteNumeroPedido() {
  const last = await prisma.pedido.findFirst({ orderBy: { createdAt: 'desc' }, select: { numero: true } });
  const n = last ? parseInt(last.numero.replace('P-', ''), 10) + 1 : 1;
  return `P-${String(n).padStart(4, '0')}`;
}

// Cliente: crear pedido (checkout)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    if (!req.user.cliente) return res.status(403).json({ error: 'Solo clientes pueden crear pedidos' });

    const { items, tipoPago, direccionEnvio, descuento = 0 } = req.body;
    if (!items?.length) return res.status(400).json({ error: 'Items requeridos' });

    const clienteId = req.user.cliente.id;
    let subtotal = 0;
    const itemsConPrecio = [];

    for (const it of items) {
      const prod = await prisma.producto.findUnique({ where: { id: it.productoId } });
      if (!prod || !prod.activo) return res.status(400).json({ error: `Producto ${it.productoId} no disponible` });
      if (prod.stock < it.cantidad) {
        return res.status(400).json({ error: `Stock insuficiente para ${prod.nombre}. Disponible: ${prod.stock}` });
      }
      const precio = Number(prod.precioVenta);
      const st = precio * it.cantidad;
      subtotal += st;
      itemsConPrecio.push({ productoId: prod.id, cantidad: it.cantidad, precioUnitario: precio, subtotal: st });
    }

    const total = Math.max(0, subtotal - Number(descuento));
    const numero = await siguienteNumeroPedido();

    const pedido = await prisma.$transaction(async (tx) => {
      const p = await tx.pedido.create({
        data: {
          numero,
          clienteId,
          subtotal,
          descuento: Number(descuento),
          total,
          tipoPago: tipoPago || 'TRANSFERENCIA',
          direccionEnvio: direccionEnvio || req.user.cliente.direccion,
          items: {
            create: itemsConPrecio.map((i) => ({
              productoId: i.productoId,
              cantidad: i.cantidad,
              precioUnitario: i.precioUnitario,
              subtotal: i.subtotal,
            })),
          },
        },
        include: { items: { include: { producto: true } } },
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
            motivo: 'pedido',
            referencia: p.id,
            usuarioId: req.user.id,
          },
        });
      }
      return p;
    });

    const full = await prisma.pedido.findUnique({
      where: { id: pedido.id },
      include: { items: { include: { producto: true } }, cliente: true },
    });
    res.status(201).json(full);
  } catch (e) {
    next(e);
  }
});

// Cliente: mis pedidos
router.get('/mis-pedidos', authMiddleware, async (req, res, next) => {
  try {
    if (!req.user.cliente) return res.json([]);
    const pedidos = await prisma.pedido.findMany({
      where: { clienteId: req.user.cliente.id },
      include: { items: { include: { producto: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(pedidos);
  } catch (e) {
    next(e);
  }
});

router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const p = await prisma.pedido.findUnique({
      where: { id: req.params.id },
      include: { items: { include: { producto: true } }, cliente: true },
    });
    if (!p) return res.status(404).json({ error: 'Pedido no encontrado' });
    if (req.user.rol === 'CLIENTE' && p.clienteId !== req.user.cliente?.id) {
      return res.status(403).json({ error: 'Sin permiso' });
    }
    res.json(p);
  } catch (e) {
    next(e);
  }
});

export default router;
