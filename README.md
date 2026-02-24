# Durán Pets — Aplicativo Web

Sistema de gestión para la tienda de comida para mascotas **Durán Pets**, ubicada en Durán, Ecuador.

## Problemática / Alcance (requisitos clave)

Ver **[PROBLEMATICA.md](./PROBLEMATICA.md)** para el detalle. Resumen:

- **Consulta rápida del cliente:** búsqueda por cédula, nombre o email en POS (Ventas).
- **Lote y caducidad en recepción:** registro de lote y fecha de caducidad por ítem al recibir mercadería.
- **Cotizaciones:** presupuestos que se pueden convertir en pedido o venta (previsto).
- **Reportes específicos:** ventas por período, top productos, stock crítico, baja rotación, margen; ampliables.
- **Auditoría y obligación de comprobantes:** factura en recepción; registro de operaciones sensibles (previsto).
- **WhatsApp / pedidos opcional:** compartir resumen de pedido por enlace WhatsApp (sin API).

## Funcionalidades

- **Control de inventario**: Stock, stock mínimo y alertas.
- **Trazabilidad**: Kardex por producto, movimientos de entrada/salida/ajuste.
- **Ventas**: POS para vendedores, historial y comprobantes.
- **Compras a proveedores**: Órdenes de compra, recepción de mercadería, factura y actualización de stock.
- **Reportes**: Ventas por período, top productos, stock crítico, baja rotación, margen.
- **Clientes**: Registro (con mascotas), catálogo, carrito, checkout, historial de pedidos y perfil.

## Tecnologías

| Capa      | Stack                    |
|-----------|--------------------------|
| Frontend  | React 18, Vite, TailwindCSS, React Router, Axios, Zustand |
| Backend   | Node.js, Express         |
| Base de datos | **SQLite** (archivo local, sin instalar nada) |
| ORM       | Prisma                   |
| Auth      | JWT, bcrypt              |

## Requisitos

- **Solo Node.js 18+** (no hace falta instalar PostgreSQL ni ninguna base de datos)

## Instalación y ejecución (todo local)

### 1. Backend

```bash
cd backend
cp .env.example .env
```

(Opcional) Editar `backend/.env` y poner tu `JWT_SECRET` si quieres. Si no, funciona con los valores por defecto.

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Se creará automáticamente el archivo **`prisma/dev.db`** (base de datos SQLite local). El API quedará en **http://localhost:4000**.  
Si ya tenías el proyecto y se añadieron modelos (p. ej. lote/caducidad, cotizaciones), vuelve a ejecutar `npx prisma generate` y `npx prisma db push`.

### 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

La aplicación quedará en **http://localhost:5173**. El proxy de Vite redirige `/api` al backend en el puerto 4000.

## Usuarios de prueba (después del seed)

| Rol      | Email                  | Contraseña   |
|----------|------------------------|--------------|
| Admin    | admin@duranpets.com    | admin123     |
| Vendedor | vendedor@duranpets.com | vendedor123  |
| Cliente  | cliente@test.com      | cliente123   |

## Estructura del proyecto

```
DuranPets/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma   # Modelos y enums
│   │   └── seed.js         # Datos iniciales
│   ├── src/
│   │   ├── index.js        # Entrada Express
│   │   ├── middleware/
│   │   │   └── auth.js     # JWT y roles
│   │   └── routes/
│   │       ├── auth.js
│   │       ├── clientes.js
│   │       ├── productos.js
│   │       ├── categorias.js
│   │       ├── marcas.js
│   │       ├── ventas.js
│   │       ├── pedidos.js
│   │       ├── inventario.js
│   │       ├── proveedores.js
│   │       ├── compras.js
│   │       └── reportes.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── store/
│   │   │   ├── authStore.js
│   │   │   └── carritoStore.js
│   │   ├── components/layout/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── cliente/
│   │   │   ├── ventas/
│   │   │   └── admin/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## Endpoints principales (API)

- `POST /api/auth/registro` — Registro cliente (con mascotas opcionales).
- `POST /api/auth/login-cliente` — Login cliente.
- `POST /api/auth/login-empleado` — Login vendedor/admin.
- `POST /api/auth/recuperar-password` — Recuperar contraseña (simulado).
- `GET /api/auth/me` — Usuario actual (requiere token).
- `GET/POST /api/productos` — Catálogo y alta (admin).
- `GET /api/productos/stock-critico` — Productos con stock ≤ mínimo.
- `GET/POST /api/ventas` — Listado y crear venta POS (vendedor/admin).
- `GET/POST /api/pedidos`, `GET /api/pedidos/mis-pedidos` — Pedidos cliente.
- `GET /api/clientes`, `GET /api/clientes/buscar?q=` — Clientes y búsqueda.
- `GET/POST /api/inventario/ajuste` — Ajustes de inventario (admin).
- `GET /api/inventario/kardex/:productoId` — Kardex por producto.
- `GET/POST /api/proveedores` — Proveedores.
- `GET/POST /api/compras`, `PATCH /api/compras/:id/factura`, `POST /api/compras/:id/recepcion` — Órdenes y recepción.
- `GET /api/reportes/ventas`, `top-productos`, `stock-critico`, `baja-rotacion`, `margen`, `productos-por-caducar?hasta=` — Reportes.

## Roles

- **CLIENTE**: Catálogo, carrito, checkout, mis pedidos, perfil.
- **VENDEDOR**: POS, historial de ventas, búsqueda de clientes y productos.
- **ADMIN**: Todo lo anterior + productos, inventario, kardex, proveedores, compras, reportes.

---

Durán Pets — Durán, Ecuador.
