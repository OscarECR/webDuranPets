import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.use(authMiddleware);

// Listar clientes (vendedor/admin) o solo el propio (cliente)
router.get('/', async (req, res, next) => {
  try {
    if (req.user.rol === 'CLIENTE') {
      const c = await prisma.cliente.findUnique({
        where: { usuarioId: req.user.id },
        include: { mascotas: true },
      });
      return res.json(c ? [c] : []);
    }
    const clientes = await prisma.cliente.findMany({
      include: { mascotas: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(clientes);
  } catch (e) {
    next(e);
  }
});

// Buscar cliente por cédula, nombre o email (para POS)
router.get('/buscar', requireRole('VENDEDOR', 'ADMIN'), async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json([]);
    const clientes = await prisma.cliente.findMany({
      where: {
        OR: [
          { cedula: { contains: q, mode: 'insensitive' } },
          { nombres: { contains: q, mode: 'insensitive' } },
          { apellidos: { contains: q, mode: 'insensitive' } },
          { usuario: { email: { contains: q, mode: 'insensitive' } } },
        ],
      },
      include: { mascotas: true, usuario: { select: { email: true } } },
      take: 20,
    });
    res.json(clientes);
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const cliente = await prisma.cliente.findFirst({
      where: req.user.rol === 'CLIENTE' ? { id, usuarioId: req.user.id } : { id },
      include: { mascotas: true, usuario: { select: { email: true } } },
    });
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(cliente);
  } catch (e) {
    next(e);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const cliente = await prisma.cliente.findFirst({
      where: req.user.rol === 'CLIENTE' ? { id, usuarioId: req.user.id } : { id },
    });
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });

    const { nombres, apellidos, cedula, telefono, direccion, ciudad } = req.body;
    const updated = await prisma.cliente.update({
      where: { id },
      data: { nombres, apellidos, cedula, telefono, direccion, ciudad },
      include: { mascotas: true },
    });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

// Actualizar mascotas del cliente
router.put('/:id/mascotas', async (req, res, next) => {
  try {
    const id = req.params.id;
    const cliente = await prisma.cliente.findFirst({
      where: req.user.rol === 'CLIENTE' ? { id, usuarioId: req.user.id } : { id },
    });
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });

    const mascotas = req.body.mascotas || [];
    await prisma.mascota.deleteMany({ where: { clienteId: id } });
    if (mascotas.length) {
      await prisma.mascota.createMany({
        data: mascotas.map((m) => ({
          clienteId: id,
          nombre: m.nombre,
          especie: m.especie || 'perro',
          raza: m.raza,
          peso: m.peso ? parseFloat(m.peso) : null,
          etapa: m.etapa,
        })),
      });
    }
    const updated = await prisma.cliente.findUnique({
      where: { id },
      include: { mascotas: true },
    });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

export default router;
