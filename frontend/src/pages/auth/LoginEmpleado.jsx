import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import api from '../../api/axios';

export default function LoginEmpleado() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login-empleado', { email, password });
      setAuth(data.token, data.user);
      if (data.user.rol === 'ADMIN') navigate('/admin/productos');
      else navigate('/ventas');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-md animate-fade-in">
      <div className="card p-8 shadow-card-hover border border-stone-200">
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl font-bold text-stone-800">Acceso empleados</h1>
          <p className="mt-1 text-stone-500 text-sm">Vendedores y administradores</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Correo</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Contraseña</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" required />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-semibold bg-stone-800 text-white hover:bg-stone-700 focus:ring-2 focus:ring-stone-500 focus:ring-offset-2 transition-colors disabled:opacity-50">
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          <Link to="/" className="font-semibold text-brand-600 hover:text-brand-700">Volver al inicio</Link>
        </p>
      </div>
    </div>
  );
}
