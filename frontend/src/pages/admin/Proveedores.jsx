import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function Proveedores() {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ ruc: '', nombre: '', contacto: '', telefono: '', email: '', direccion: '' });

  const cargar = () => {
    api.get('/proveedores').then((res) => setProveedores(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/proveedores', form);
    setForm({ ruc: '', nombre: '', contacto: '', telefono: '', email: '', direccion: '' });
    setModal(false);
    cargar();
  };

  if (loading) return <p className="text-stone-500">Cargando...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Proveedores</h1>
        <button
          type="button"
          onClick={() => setModal(true)}
          className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700"
        >
          Nuevo proveedor
        </button>
      </div>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-100">
            <tr>
              <th className="text-left p-3">RUC</th>
              <th className="text-left p-3">Nombre</th>
              <th className="text-left p-3">Contacto</th>
              <th className="text-left p-3">Teléfono</th>
              <th className="text-left p-3">Email</th>
            </tr>
          </thead>
          <tbody>
            {proveedores.map((p) => (
              <tr key={p.id} className="border-t border-stone-200">
                <td className="p-3">{p.ruc || '—'}</td>
                <td className="p-3">{p.nombre}</td>
                <td className="p-3">{p.contacto || '—'}</td>
                <td className="p-3">{p.telefono || '—'}</td>
                <td className="p-3">{p.email || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-10 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Nuevo proveedor</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">RUC</label>
                <input
                  value={form.ruc}
                  onChange={(e) => setForm((f) => ({ ...f, ruc: e.target.value }))}
                  className="w-full border border-stone-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Nombre *</label>
                <input
                  value={form.nombre}
                  onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                  className="w-full border border-stone-300 rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Contacto</label>
                <input
                  value={form.contacto}
                  onChange={(e) => setForm((f) => ({ ...f, contacto: e.target.value }))}
                  className="w-full border border-stone-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Teléfono</label>
                <input
                  value={form.telefono}
                  onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))}
                  className="w-full border border-stone-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full border border-stone-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Dirección</label>
                <input
                  value={form.direccion}
                  onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))}
                  className="w-full border border-stone-300 rounded px-3 py-2"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700">
                  Guardar
                </button>
                <button type="button" onClick={() => setModal(false)} className="bg-stone-200 px-4 py-2 rounded font-medium hover:bg-stone-300">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
