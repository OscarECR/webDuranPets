import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

// Público: catálogo con filtros
router.get('/', async (req, res, next) => {
  try {
    const { categoria, marca, peso, etapa, busqueda, activo } = req.query;
    const where = {};
    if (categoria) where.categoriaId = categoria;
    if (marca) where.marcaId = marca;
    if (peso) where.peso = { contains: peso, mode: 'insensitive' };
    if (etapa) where.etapa = { equals: etapa, mode: 'insensitive' };
    if (busqueda) {
      where.OR = [
        { nombre: { contains: busqueda, mode: 'insensitive' } },
        { codigo: { contains: busqueda, mode: 'insensitive' } },
      ];
    }
    if (activo !== undefined) where.activo = activo === 'true';

    const productos = await prisma.producto.findMany({
      where,
      include: { categoria: true, marca: true },
      orderBy: { nombre: 'asc' },
    });
    res.json(productos);
  } catch (e) {
    next(e);
  }
});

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

router.get('/:id', async (req, res, next) => {
  try {
    const p = await prisma.producto.findUnique({
      where: { id: req.params.id },
      include: { categoria: true, marca: true },
    });
    if (!p) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(p);
  } catch (e) {
    next(e);
  }
});

// Admin: CRUD
router.post('/', authMiddleware, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const body = req.body;
    const producto = await prisma.producto.create({
      data: {
        codigo: body.codigo,
        nombre: body.nombre,
        descripcion: body.descripcion,
        precioVenta: body.precioVenta,
        precioCosto: body.precioCosto,
        stock: body.stock ?? 0,
        stockMinimo: body.stockMinimo ?? 5,
        unidad: body.unidad ?? 'unidad',
        peso: body.peso,
        etapa: body.etapa,
        imagen: body.imagen,
        categoriaId: body.categoriaId,
        marcaId: body.marcaId,
      },
      include: { categoria: true, marca: true },
    });
    res.status(201).json(producto);
  } catch (e) {
    next(e);
  }
});

router.patch('/:id', authMiddleware, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = req.params.id;
    const body = req.body;
    const producto = await prisma.producto.update({
      where: { id },
      data: {
        codigo: body.codigo,
        nombre: body.nombre,
        descripcion: body.descripcion,
        precioVenta: body.precioVenta,
        precioCosto: body.precioCosto,
        stock: body.stock,
        stockMinimo: body.stockMinimo,
        unidad: body.unidad,
        peso: body.peso,
        etapa: body.etapa,
        imagen: body.imagen,
        activo: body.activo,
        categoriaId: body.categoriaId,
        marcaId: body.marcaId,
      },
      include: { categoria: true, marca: true },
    });
    res.json(producto);
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', authMiddleware, requireRole('ADMIN'), async (req, res, next) => {
  try {
    await prisma.producto.update({
      where: { id: req.params.id },
      data: { activo: false },
    });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

export default router;
