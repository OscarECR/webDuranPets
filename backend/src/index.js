import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import clientesRoutes from './routes/clientes.js';
import productosRoutes from './routes/productos.js';
import categoriasRoutes from './routes/categorias.js';
import marcasRoutes from './routes/marcas.js';
import ventasRoutes from './routes/ventas.js';
import pedidosRoutes from './routes/pedidos.js';
import inventarioRoutes from './routes/inventario.js';
import proveedoresRoutes from './routes/proveedores.js';
import comprasRoutes from './routes/compras.js';
import reportesRoutes from './routes/reportes.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/marcas', marcasRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/proveedores', proveedoresRoutes);
app.use('/api/compras', comprasRoutes);
app.use('/api/reportes', reportesRoutes);

app.get('/api/health', (_, res) => res.json({ ok: true, message: 'Durán Pets API' }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`Durán Pets API en http://localhost:${PORT}`);
});
