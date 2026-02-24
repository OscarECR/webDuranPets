import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req, res, next) => {
  try {
    const marcas = await prisma.marca.findMany({ orderBy: { nombre: 'asc' } });
    res.json(marcas);
  } catch (e) {
    next(e);
  }
});

export default router;
