import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const prisma = new PrismaClient();
const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const proveedores = await prisma.proveedor.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' },
    });
    res.json(proveedores);
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const p = await prisma.proveedor.findUnique({
      where: { id: req.params.id },
      include: { ordenes: true },
    });
    if (!p) return res.status(404).json({ error: 'Proveedor no encontrado' });
    res.json(p);
  } catch (e) {
    next(e);
  }
});

router.post('/', authMiddleware, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const body = req.body;
    const proveedor = await prisma.proveedor.create({
      data: {
        ruc: body.ruc,
        nombre: body.nombre,
        contacto: body.contacto,
        telefono: body.telefono,
        email: body.email,
        direccion: body.direccion,
      },
    });
    res.status(201).json(proveedor);
  } catch (e) {
    next(e);
  }
});

router.patch('/:id', authMiddleware, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { ruc, nombre, contacto, telefono, email, direccion, activo } = req.body;
    const proveedor = await prisma.proveedor.update({
      where: { id: req.params.id },
      data: { ruc, nombre, contacto, telefono, email, direccion, activo },
    });
    res.json(proveedor);
  } catch (e) {
    next(e);
  }
});

export default router;
