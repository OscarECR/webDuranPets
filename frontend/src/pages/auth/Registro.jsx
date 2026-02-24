import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import api from '../../api/axios';

export default function Registro() {
  const [form, setForm] = useState({
    email: '',
    password: '',
    nombres: '',
    apellidos: '',
    cedula: '',
    telefono: '',
    direccion: '',
    mascotas: [{ nombre: '', especie: 'perro', raza: '', peso: '', etapa: 'adulto' }],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const updateMascota = (index, key, value) => {
    setForm((f) => ({
      ...f,
      mascotas: f.mascotas.map((m, i) => (i === index ? { ...m, [key]: value } : m)),
    }));
  };

  const addMascota = () => {
    setForm((f) => ({ ...f, mascotas: [...f.mascotas, { nombre: '', especie: 'perro', raza: '', peso: '', etapa: 'adulto' }] }));
  };

  const removeMascota = (index) => {
    setForm((f) => ({ ...f, mascotas: f.mascotas.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const mascotas = form.mascotas
        .filter((m) => m.nombre.trim())
        .map((m) => ({ ...m, peso: m.peso ? parseFloat(m.peso) : null }));
      const { data } = await api.post('/auth/registro', {
        ...form,
        mascotas,
      });
      setAuth(data.token, data.user);
      navigate('/catalogo');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-lg animate-fade-in">
      <div className="card p-8 shadow-card-hover">
        <div className="text-center mb-8">
          <span className="text-4xl block mb-2" aria-hidden>🐾</span>
          <h1 className="font-display text-2xl font-bold text-stone-800">Crear cuenta</h1>
          <p className="mt-1 text-stone-500 text-sm">Regístrate y compra con confianza</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Nombres *</label>
              <input value={form.nombres} onChange={(e) => update('nombres', e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Apellidos *</label>
              <input value={form.apellidos} onChange={(e) => update('apellidos', e.target.value)} className="input-field" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Correo *</label>
            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Contraseña *</label>
            <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} className="input-field" required minLength={6} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Cédula</label>
              <input value={form.cedula} onChange={(e) => update('cedula', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Teléfono</label>
              <input value={form.telefono} onChange={(e) => update('telefono', e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Dirección</label>
            <input value={form.direccion} onChange={(e) => update('direccion', e.target.value)} className="input-field" />
          </div>
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-stone-700">Mascotas (opcional)</label>
              <button type="button" onClick={addMascota} className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                + Añadir mascota
              </button>
            </div>
            {form.mascotas.map((m, i) => (
              <div key={i} className="flex flex-wrap gap-2 items-end mb-2 p-3 bg-stone-50 rounded-xl">
                <input placeholder="Nombre" value={m.nombre} onChange={(e) => updateMascota(i, 'nombre', e.target.value)} className="input-field flex-1 min-w-[80px] py-2 text-sm" />
                <select value={m.especie} onChange={(e) => updateMascota(i, 'especie', e.target.value)} className="input-field w-auto min-w-[90px] py-2 text-sm">
                  <option value="perro">Perro</option>
                  <option value="gato">Gato</option>
                  <option value="otro">Otro</option>
                </select>
                <input placeholder="Raza" value={m.raza} onChange={(e) => updateMascota(i, 'raza', e.target.value)} className="input-field w-24 py-2 text-sm" />
                <input placeholder="Peso (kg)" value={m.peso} onChange={(e) => updateMascota(i, 'peso', e.target.value)} className="input-field w-20 py-2 text-sm" />
                <select value={m.etapa} onChange={(e) => updateMascota(i, 'etapa', e.target.value)} className="input-field w-auto min-w-[90px] py-2 text-sm">
                  <option value="cachorro">Cachorro</option>
                  <option value="adulto">Adulto</option>
                  <option value="senior">Senior</option>
                </select>
                <button type="button" onClick={() => removeMascota(i)} className="text-red-600 text-sm font-medium hover:underline py-2">
                  Quitar
                </button>
              </div>
            ))}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            {loading ? 'Registrando...' : 'Registrarme'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          ¿Ya tienes cuenta? <Link to="/login-cliente" className="font-semibold text-brand-600 hover:text-brand-700">Iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}
