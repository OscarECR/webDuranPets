import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function Inventario() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ajuste, setAjuste] = useState({ productoId: '', cantidad: '', motivo: 'ajuste' });
  const [enviando, setEnviando] = useState(false);

  const cargar = () => {
    api.get('/productos').then((res) => setProductos(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleAjuste = async (e) => {
    e.preventDefault();
    if (!ajuste.productoId || !ajuste.cantidad) return;
    setEnviando(true);
    try {
      await api.post('/inventario/ajuste', {
        productoId: ajuste.productoId,
        cantidad: parseInt(ajuste.cantidad, 10),
        motivo: ajuste.motivo,
      });
      setAjuste({ productoId: '', cantidad: '', motivo: 'ajuste' });
      cargar();
    } finally {
      setEnviando(false);
    }
  };

  if (loading) return <p className="text-stone-500">Cargando...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Inventario y ajustes</h1>
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <h2 className="font-semibold mb-4">Registrar ajuste (pérdida, daño, caducidad)</h2>
        <form onSubmit={handleAjuste} className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Producto</label>
            <select
              value={ajuste.productoId}
              onChange={(e) => setAjuste((a) => ({ ...a, productoId: e.target.value }))}
              className="border border-stone-300 rounded px-3 py-2 min-w-[200px]"
              required
            >
              <option value="">Seleccionar</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>{p.codigo} — {p.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Cantidad (+ entrada / - salida)</label>
            <input
              type="number"
              value={ajuste.cantidad}
              onChange={(e) => setAjuste((a) => ({ ...a, cantidad: e.target.value }))}
              placeholder="Ej. -2 o +5"
              className="border border-stone-300 rounded px-3 py-2 w-28"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Motivo</label>
            <select
              value={ajuste.motivo}
              onChange={(e) => setAjuste((a) => ({ ...a, motivo: e.target.value }))}
              className="border border-stone-300 rounded px-3 py-2"
            >
              <option value="ajuste">Ajuste</option>
              <option value="pérdida">Pérdida</option>
              <option value="daño">Daño</option>
              <option value="caducidad">Caducidad</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={enviando}
            className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700 disabled:opacity-50"
          >
            Aplicar ajuste
          </button>
        </form>
      </div>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-100">
            <tr>
              <th className="text-left p-3">Código</th>
              <th className="text-left p-3">Nombre</th>
              <th className="text-left p-3">Stock</th>
              <th className="text-left p-3">Mínimo</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className="border-t border-stone-200">
                <td className="p-3">{p.codigo}</td>
                <td className="p-3">{p.nombre}</td>
                <td className="p-3">
                  <span className={p.stock <= p.stockMinimo ? 'text-red-600 font-medium' : ''}>{p.stock}</span>
                </td>
                <td className="p-3">{p.stockMinimo}</td>
                <td className="p-3">
                  <Link to={`/admin/inventario/kardex/${p.id}`} className="text-brand-600 hover:underline">
                    Ver Kardex
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
