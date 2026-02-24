import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const prisma = new PrismaClient();
const router = Router();

router.use(authMiddleware);
router.use(requireRole('ADMIN'));

// Kardex por producto
router.get('/kardex/:productoId', async (req, res, next) => {
  try {
    const movimientos = await prisma.movimientoInventario.findMany({
      where: { productoId: req.params.productoId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(movimientos);
  } catch (e) {
    next(e);
  }
});

// Ajuste de inventario (pérdida, daño, caducidad)
router.post('/ajuste', async (req, res, next) => {
  try {
    const { productoId, cantidad, motivo } = req.body;
    if (!productoId || cantidad === undefined) {
      return res.status(400).json({ error: 'productoId y cantidad requeridos' });
    }
    const qty = parseInt(cantidad, 10);
    if (qty === 0) return res.status(400).json({ error: 'Cantidad debe ser distinta de 0' });

    const prod = await prisma.producto.findUnique({ where: { id: productoId } });
    if (!prod) return res.status(404).json({ error: 'Producto no encontrado' });

    const stockAnterior = prod.stock;
    let stockNuevo = stockAnterior + qty; // qty puede ser negativo
    if (stockNuevo < 0) return res.status(400).json({ error: 'Stock resultante no puede ser negativo' });

    const tipo = qty > 0 ? 'ENTRADA' : 'SALIDA';

    await prisma.$transaction([
      prisma.producto.update({ where: { id: productoId }, data: { stock: stockNuevo } }),
      prisma.movimientoInventario.create({
        data: {
          productoId,
          tipo: 'AJUSTE',
          cantidad: qty,
          stockAnterior,
          stockNuevo,
          motivo: motivo || 'ajuste',
          usuarioId: req.user.id,
        },
      }),
    ]);

    const updated = await prisma.producto.findUnique({
      where: { id: productoId },
      include: { categoria: true, marca: true },
    });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

export default router;
