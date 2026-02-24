import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

import Layout from './components/layout/Layout';
import LayoutEmpleado from './components/layout/LayoutEmpleado';

import LoginCliente from './pages/auth/LoginCliente';
import LoginEmpleado from './pages/auth/LoginEmpleado';
import Registro from './pages/auth/Registro';
import RecuperarPassword from './pages/auth/RecuperarPassword';

import Inicio from './pages/Inicio';
import Catalogo from './pages/cliente/Catalogo';
import ProductoDetalle from './pages/cliente/ProductoDetalle';
import Carrito from './pages/cliente/Carrito';
import Checkout from './pages/cliente/Checkout';
import Confirmacion from './pages/cliente/Confirmacion';
import MisPedidos from './pages/cliente/MisPedidos';
import Perfil from './pages/cliente/Perfil';

import PanelVentas from './pages/ventas/PanelVentas';
import HistorialVentas from './pages/ventas/HistorialVentas';

import ProductosAdmin from './pages/admin/ProductosAdmin';
import ProductoForm from './pages/admin/ProductoForm';
import Inventario from './pages/admin/Inventario';
import Kardex from './pages/admin/Kardex';
import Proveedores from './pages/admin/Proveedores';
import OrdenesCompra from './pages/admin/OrdenesCompra';
import OrdenCompraDetalle from './pages/admin/OrdenCompraDetalle';
import Reportes from './pages/admin/Reportes';

function RutaProtegida({ children, roles }) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  if (!token) return <Navigate to="/login-cliente" replace />;
  if (roles && user && !roles.includes(user.rol)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="login-cliente" element={<LoginCliente />} />
        <Route path="login-empleado" element={<LoginEmpleado />} />
        <Route path="registro" element={<Registro />} />
        <Route path="recuperar-password" element={<RecuperarPassword />} />

        <Route path="catalogo" element={<Catalogo />} />
        <Route path="producto/:id" element={<ProductoDetalle />} />
        <Route path="carrito" element={<Carrito />} />

        <Route
          path="checkout"
          element={
            <RutaProtegida roles={['CLIENTE']}>
              <Checkout />
            </RutaProtegida>
          }
        />
        <Route
          path="confirmacion/:pedidoId"
          element={
            <RutaProtegida roles={['CLIENTE']}>
              <Confirmacion />
            </RutaProtegida>
          }
        />
        <Route
          path="mis-pedidos"
          element={
            <RutaProtegida roles={['CLIENTE']}>
              <MisPedidos />
            </RutaProtegida>
          }
        />
        <Route
          path="perfil"
          element={
            <RutaProtegida roles={['CLIENTE']}>
              <Perfil />
            </RutaProtegida>
          }
        />
      </Route>

      <Route path="/ventas" element={<LayoutEmpleado allowedRoles={['VENDEDOR', 'ADMIN']} />}>
        <Route index element={<PanelVentas />} />
        <Route path="historial" element={<HistorialVentas />} />
      </Route>

      <Route path="/admin" element={<LayoutEmpleado allowedRoles={['ADMIN']} />}>
        <Route index element={<Navigate to="/admin/productos" replace />} />
        <Route path="productos" element={<ProductosAdmin />} />
        <Route path="productos/nuevo" element={<ProductoForm />} />
        <Route path="productos/:id/editar" element={<ProductoForm />} />
        <Route path="inventario" element={<Inventario />} />
        <Route path="inventario/kardex/:productoId" element={<Kardex />} />
        <Route path="proveedores" element={<Proveedores />} />
        <Route path="compras" element={<OrdenesCompra />} />
        <Route path="compras/:id" element={<OrdenCompraDetalle />} />
        <Route path="reportes" element={<Reportes />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
