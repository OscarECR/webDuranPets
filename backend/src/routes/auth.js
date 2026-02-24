import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'secret-dev';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '7d';

function tokenFor(user) {
  return jwt.sign(
    { userId: user.id, rol: user.rol },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

// Registro de cliente (incluye datos de mascota opcional)
router.post('/registro', async (req, res, next) => {
  try {
    const { email, password, nombres, apellidos, cedula, telefono, direccion, mascotas } = req.body;
    if (!email || !password || !nombres || !apellidos) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }
    const exists = await prisma.usuario.findUnique({ where: { email } });
    if (exists) return res.status(400).json({ error: 'El email ya está registrado' });

    const passwordHash = await bcrypt.hash(password, 10);
    const usuario = await prisma.usuario.create({
      data: {
        email,
        passwordHash,
        rol: 'CLIENTE',
        cliente: {
          create: {
            nombres,
            apellidos,
            cedula: cedula || null,
            telefono: telefono || null,
            direccion: direccion || null,
            mascotas: mascotas?.length
              ? { create: mascotas.map((m) => ({ nombre: m.nombre, especie: m.especie || 'perro', raza: m.raza, peso: m.peso, etapa: m.etapa })) }
              : undefined,
          },
        },
      },
      include: { cliente: { include: { mascotas: true } } },
    });

    const token = tokenFor(usuario);
    res.status(201).json({
      token,
      user: {
        id: usuario.id,
        email: usuario.email,
        rol: usuario.rol,
        cliente: usuario.cliente,
      },
    });
  } catch (e) {
    next(e);
  }
});

// Login cliente
router.post('/login-cliente', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const usuario = await prisma.usuario.findUnique({
      where: { email, rol: 'CLIENTE' },
      include: { cliente: { include: { mascotas: true } } },
    });
    if (!usuario || !(await bcrypt.compare(password, usuario.passwordHash))) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    if (!usuario.activo) return res.status(401).json({ error: 'Cuenta desactivada' });
    const token = tokenFor(usuario);
    res.json({
      token,
      user: { id: usuario.id, email: usuario.email, rol: usuario.rol, cliente: usuario.cliente },
    });
  } catch (e) {
    next(e);
  }
});

// Login empleado (vendedor / admin)
router.post('/login-empleado', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const usuario = await prisma.usuario.findUnique({
      where: { email },
      include: { empleado: true },
    });
    if (!usuario || usuario.rol === 'CLIENTE') {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    if (!(await bcrypt.compare(password, usuario.passwordHash))) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    if (!usuario.activo) return res.status(401).json({ error: 'Cuenta desactivada' });
    const token = tokenFor(usuario);
    res.json({
      token,
      user: { id: usuario.id, email: usuario.email, rol: usuario.rol, empleado: usuario.empleado },
    });
  } catch (e) {
    next(e);
  }
});

// Recuperar contraseña (simulado: solo genera token y devuelve mensaje)
router.post('/recuperar-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    const usuario = await prisma.usuario.findUnique({ where: { email } });
    if (!usuario) {
      return res.json({ message: 'Si el correo existe, recibirás instrucciones para recuperar tu contraseña.' });
    }
    const token = `rec-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    await prisma.recuperacionContrasena.create({
      data: {
        token,
        usuarioId: usuario.id,
        expiraEn: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    res.json({ message: 'Si el correo existe, recibirás instrucciones para recuperar tu contraseña.' });
  } catch (e) {
    next(e);
  }
});

// Me (perfil del usuario autenticado)
router.get('/me', authMiddleware, (req, res) => {
  const u = req.user;
  res.json({
    id: u.id,
    email: u.email,
    rol: u.rol,
    cliente: u.cliente,
    empleado: u.empleado,
  });
});

export default router;
