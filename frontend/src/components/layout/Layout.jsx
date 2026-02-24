import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useCarritoStore } from '../../store/carritoStore';
import { LOGO_SRC, LOGO_ALT } from '../../lib/imagenes';

export default function Layout() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const totalItems = useCarritoStore((s) => s.totalItems());
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5]">
      <header className="sticky top-0 z-50 bg-white/98 backdrop-blur-md border-b border-stone-200/60 shadow-soft">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between h-16 lg:h-[4.25rem]">
            <Link
              to="/"
              className="flex items-center gap-2 text-xl font-display font-bold text-stone-800 hover:text-brand-600 transition-colors shrink-0"
            >
              {!logoError ? (
                <img
                  src={LOGO_SRC}
                  alt={LOGO_ALT}
                  className="h-10 w-auto max-w-[180px] object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <>
                  <span className="text-2xl" aria-hidden>🐾</span>
                  <span>Durán Pets</span>
                </>
              )}
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              <Link
                to="/catalogo"
                className="px-4 py-2 rounded-lg font-medium text-stone-600 hover:text-brand-600 hover:bg-brand-50 transition-colors"
              >
                Catálogo
              </Link>
              <Link
                to="/carrito"
                className="relative flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-stone-600 hover:text-brand-600 hover:bg-brand-50 transition-colors"
              >
                Carrito
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[1.25rem] h-5 px-1.5 bg-brand-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-fade-in">
                    {totalItems}
                  </span>
                )}
              </Link>
              {!token ? (
                <>
                  <Link
                    to="/login-cliente"
                    className="px-4 py-2 rounded-lg font-medium text-stone-600 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                  >
                    Iniciar sesión
                  </Link>
                  <Link
                    to="/registro"
                    className="ml-2 btn-primary text-sm py-2.5 px-5"
                  >
                    Registrarse
                  </Link>
                  <Link
                    to="/login-empleado"
                    className="px-3 py-2 text-stone-400 hover:text-stone-600 text-sm transition-colors"
                  >
                    Empleados
                  </Link>
                </>
              ) : (
                <>
                  {user?.rol === 'CLIENTE' && (
                    <>
                      <Link to="/mis-pedidos" className="px-4 py-2 rounded-lg font-medium text-stone-600 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                        Mis pedidos
                      </Link>
                      <Link to="/perfil" className="px-4 py-2 rounded-lg font-medium text-stone-600 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                        Perfil
                      </Link>
                    </>
                  )}
                  {(user?.rol === 'VENDEDOR' || user?.rol === 'ADMIN') && (
                    <Link to="/ventas" className="ml-2 btn-primary text-sm py-2.5 px-5">
                      Ventas
                    </Link>
                  )}
                  {user?.rol === 'ADMIN' && (
                    <Link to="/admin/productos" className="px-4 py-2 rounded-lg font-medium text-stone-600 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={logout}
                    className="px-4 py-2 rounded-lg font-medium text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-colors"
                  >
                    Salir
                  </button>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-stone-800 text-stone-300">
        <div className="container mx-auto px-4 lg:px-6 py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-5xl mx-auto">
            <div>
              {!logoError ? (
                <img src={LOGO_SRC} alt={LOGO_ALT} className="h-10 w-auto max-w-[160px] object-contain brightness-0 invert opacity-90" onError={() => setLogoError(true)} />
              ) : (
                <p className="font-display font-bold text-white text-lg flex items-center gap-2">
                  <span>🐾</span> Durán Pets
                </p>
              )}
              <p className="mt-4 text-sm text-stone-400 leading-relaxed max-w-xs">
                Tu tienda de confianza para alimento y cuidados de mascotas en Durán, Ecuador.
              </p>
            </div>
            <div>
              <p className="font-semibold text-white text-sm uppercase tracking-wider mb-4">Enlaces</p>
              <ul className="space-y-3 text-sm">
                <li><Link to="/catalogo" className="hover:text-brand-400 transition-colors">Catálogo</Link></li>
                <li><Link to="/carrito" className="hover:text-brand-400 transition-colors">Carrito</Link></li>
                <li><Link to="/registro" className="hover:text-brand-400 transition-colors">Registrarse</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-white text-sm uppercase tracking-wider mb-4">Contacto</p>
              <p className="text-sm text-stone-400">Durán, Ecuador</p>
              <p className="text-sm mt-1 text-stone-400">Comida para perros, gatos y más.</p>
            </div>
          </div>
          <div className="border-t border-stone-600/80 mt-10 pt-6 text-center text-sm text-stone-500">
            © {new Date().getFullYear()} Durán Pets. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}
