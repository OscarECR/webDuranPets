import { Outlet, Navigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function LayoutEmpleado({ allowedRoles = ['VENDEDOR', 'ADMIN'] }) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  if (!token) return <Navigate to="/login-empleado" replace />;
  if (!user || !allowedRoles.includes(user.rol)) return <Navigate to="/" replace />;

  const isAdmin = user.rol === 'ADMIN';

  return (
    <div className="min-h-screen flex flex-col bg-stone-100">
      <header className="bg-stone-800 text-white shadow">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link to={isAdmin ? '/admin/productos' : '/ventas'} className="text-xl font-bold">
            🐾 Durán Pets — {isAdmin ? 'Administración' : 'Ventas'}
          </Link>
          <nav className="flex gap-4">
            <Link to="/ventas" className="hover:underline">
              POS / Ventas
            </Link>
            {isAdmin && (
              <>
                <Link to="/admin/productos" className="hover:underline">
                  Productos
                </Link>
                <Link to="/admin/inventario" className="hover:underline">
                  Inventario
                </Link>
                <Link to="/admin/proveedores" className="hover:underline">
                  Proveedores
                </Link>
                <Link to="/admin/compras" className="hover:underline">
                  Compras
                </Link>
                <Link to="/admin/reportes" className="hover:underline">
                  Reportes
                </Link>
              </>
            )}
            <Link to="/" className="text-stone-400 hover:text-white">
              Ir al sitio
            </Link>
            <button type="button" onClick={() => useAuthStore.getState().logout()} className="hover:underline">
              Salir
            </button>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
