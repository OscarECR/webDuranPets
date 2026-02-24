import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function Perfil() {
  const user = useAuthStore((s) => s.user);
  const [cliente, setCliente] = useState(null);
  const [form, setForm] = useState({ nombres: '', apellidos: '', cedula: '', telefono: '', direccion: '', ciudad: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user?.cliente?.id) return;
    api.get(`/clientes/${user.cliente.id}`).then((res) => {
      setCliente(res.data);
      setForm({
        nombres: res.data.nombres || '',
        apellidos: res.data.apellidos || '',
        cedula: res.data.cedula || '',
        telefono: res.data.telefono || '',
        direccion: res.data.direccion || '',
        ciudad: res.data.ciudad || '',
      });
    });
  }, [user?.cliente?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cliente) return;
    await api.patch(`/clientes/${cliente.id}`, form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (!cliente) return <p className="text-stone-500">Cargando...</p>;

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Mi perfil</h1>
      <p className="text-stone-500 mb-4">Correo: {user?.email}</p>
      <form onSubmit={handleSubmit} className="space-y-4 bg-white rounded-xl shadow p-6">
        {saved && <p className="text-green-600 text-sm">Guardado correctamente.</p>}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Nombres</label>
            <input
              value={form.nombres}
              onChange={(e) => setForm((f) => ({ ...f, nombres: e.target.value }))}
              className="w-full border border-stone-300 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Apellidos</label>
            <input
              value={form.apellidos}
              onChange={(e) => setForm((f) => ({ ...f, apellidos: e.target.value }))}
              className="w-full border border-stone-300 rounded px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Cédula</label>
          <input
            value={form.cedula}
            onChange={(e) => setForm((f) => ({ ...f, cedula: e.target.value }))}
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
          <label className="block text-sm font-medium text-stone-700 mb-1">Dirección</label>
          <input
            value={form.direccion}
            onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))}
            className="w-full border border-stone-300 rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Ciudad</label>
          <input
            value={form.ciudad}
            onChange={(e) => setForm((f) => ({ ...f, ciudad: e.target.value }))}
            className="w-full border border-stone-300 rounded px-3 py-2"
          />
        </div>
        <div>
          <p className="text-sm font-medium text-stone-700 mb-2">Mascotas</p>
          {cliente.mascotas?.length ? (
            <ul className="list-disc list-inside text-stone-600">
              {cliente.mascotas.map((m) => (
                <li key={m.id}>{m.nombre} — {m.especie} · {m.etapa}</li>
              ))}
            </ul>
          ) : (
            <p className="text-stone-500 text-sm">Sin mascotas registradas.</p>
          )}
        </div>
        <button type="submit" className="w-full bg-brand-600 text-white py-2 rounded font-medium hover:bg-brand-700">
          Guardar cambios
        </button>
      </form>
    </div>
  );
}
