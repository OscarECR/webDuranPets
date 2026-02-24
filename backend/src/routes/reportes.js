import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const prisma = new PrismaClient();
const router = Router();

router.use(authMiddleware);
router.use(requireRole('ADMIN', 'VENDEDOR'));

// Ventas por período
router.get('/ventas', async (req, res, next) => {
  try {
    const { desde, hasta, agrupar } = req.query; // agrupar: dia, semana, mes
    const where = { estado: 'completada' };
    if (desde) where.createdAt = { ...where.createdAt, gte: new Date(desde) };
    if (hasta) where.createdAt = { ...where.createdAt, lte: new Date(hasta) };

    const ventas = await prisma.venta.findMany({
      where,
      include: { items: true },
    });

    const totalVentas = ventas.reduce((s, v) => s + Number(v.total), 0);
    const cantidadVentas = ventas.length;

    if (agrupar === 'dia') {
      const porDia = {};
      ventas.forEach((v) => {
        const key = v.createdAt.toISOString().slice(0, 10);
        if (!porDia[key]) porDia[key] = { fecha: key, total: 0, cantidad: 0 };
        porDia[key].total += Number(v.total);
        porDia[key].cantidad += 1;
      });
      return res.json({ totalVentas, cantidadVentas, porDia: Object.values(porDia).sort((a, b) => a.fecha.localeCompare(b.fecha)) });
    }
    if (agrupar === 'semana' || agrupar === 'mes') {
      const porPeriodo = {};
      ventas.forEach((v) => {
        const d = new Date(v.createdAt);
        const key = agrupar === 'mes' ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : `${d.getFullYear()}-W${String(Math.ceil(d.getDate() / 7)).padStart(2, '0')}`;
        if (!porPeriodo[key]) porPeriodo[key] = { periodo: key, total: 0, cantidad: 0 };
        porPeriodo[key].total += Number(v.total);
        porPeriodo[key].cantidad += 1;
      });
      return res.json({ totalVentas, cantidadVentas, porPeriodo: Object.values(porPeriodo).sort((a, b) => a.periodo.localeCompare(b.periodo)) });
    }

    res.json({ totalVentas, cantidadVentas, ventas });
  } catch (e) {
    next(e);
  }
});

// Top productos vendidos
router.get('/top-productos', async (req, res, next) => {
  try {
    const { desde, hasta, limite = 10 } = req.query;
    const ventaFilter = { estado: 'completada' };
    if (desde || hasta) {
      ventaFilter.createdAt = {};
      if (desde) ventaFilter.createdAt.gte = new Date(desde);
      if (hasta) ventaFilter.createdAt.lte = new Date(hasta);
    }
    const items = await prisma.itemVenta.groupBy({
      by: ['productoId'],
      _sum: { cantidad: true, subtotal: true },
      where: { venta: ventaFilter },
    });

    const ids = items.map((i) => i.productoId);
    const productos = await prisma.producto.findMany({ where: { id: { in: ids } }, include: { marca: true } });
    const mapProd = Object.fromEntries(productos.map((p) => [p.id, p]));

    const top = items
      .map((i) => ({
        producto: mapProd[i.productoId],
        cantidadVendida: i._sum.cantidad,
        totalVendido: Number(i._sum.subtotal || 0),
      }))
      .sort((a, b) => b.cantidadVendida - a.cantidadVendida)
      .slice(0, parseInt(limite, 10));

    res.json(top);
  } catch (e) {
    next(e);
  }
});

// Stock crítico
router.get('/stock-critico', async (req, res, next) => {
  try {
    const productos = await prisma.producto.findMany({
      where: { activo: true },
      include: { categoria: true, marca: true },
    });
    const criticos = productos.filter((p) => p.stock <= p.stockMinimo);
    res.json(criticos);
  } catch (e) {
    next(e);
  }
});

// Baja rotación (productos con poco movimiento en X días)
router.get('/baja-rotacion', async (req, res, next) => {
  try {
    const dias = parseInt(req.query.dias || '30', 10);
    const desde = new Date();
    desde.setDate(desde.getDate() - dias);

    const vendidos = await prisma.itemVenta.groupBy({
      by: ['productoId'],
      _sum: { cantidad: true },
      where: { venta: { estado: 'completada', createdAt: { gte: desde } } },
    });

    const todos = await prisma.producto.findMany({
      where: { activo: true },
      include: { marca: true, categoria: true },
    });
    const mapVenta = Object.fromEntries(vendidos.map((v) => [v.productoId, v._sum.cantidad || 0]));
    const bajaRotacion = todos
      .filter((p) => (mapVenta[p.id] || 0) < 3)
      .map((p) => ({ ...p, cantidadVendida: mapVenta[p.id] || 0 }))
      .sort((a, b) => a.cantidadVendida - b.cantidadVendida);

    res.json(bajaRotacion);
  } catch (e) {
    next(e);
  }
});

// Margen (precio venta - costo)
router.get('/margen', async (req, res, next) => {
  try {
    const productos = await prisma.producto.findMany({
      where: { activo: true, precioCosto: { not: null } },
      include: { marca: true, categoria: true },
    });
    const conMargen = productos.map((p) => {
      const venta = Number(p.precioVenta);
      const costo = Number(p.precioCosto || 0);
      const margen = venta - costo;
      const margenPct = costo ? (margen / costo) * 100 : 0;
      return { ...p, margen, margenPct };
    });
    res.json(conMargen.sort((a, b) => b.margenPct - a.margenPct));
  } catch (e) {
    next(e);
  }
});

// Productos por caducar (desde recepciones con lote/caducidad)
router.get('/productos-por-caducar', async (req, res, next) => {
  try {
    const hasta = req.query.hasta ? new Date(req.query.hasta) : (() => { const d = new Date(); d.setDate(d.getDate() + 90); return d; })();
    const items = await prisma.itemRecepcion.findMany({
      where: { fechaCaducidad: { not: null, lte: hasta } },
      include: { producto: { include: { marca: true } }, recepcion: true },
      orderBy: { fechaCaducidad: 'asc' },
    });
    res.json(items.map((i) => ({
      producto: i.producto,
      lote: i.lote,
      fechaCaducidad: i.fechaCaducidad,
      cantidadRecibida: i.cantidadRecibida,
    })));
  } catch (e) {
    next(e);
  }
});

export default router;
