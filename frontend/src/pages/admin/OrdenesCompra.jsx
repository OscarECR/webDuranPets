import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function OrdenesCompra() {
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [proveedores, setProveedores] = useState([]);
  const [productos, setProductos] = useState([]);
  const [nuevaOrden, setNuevaOrden] = useState({
    proveedorId: '',
    items: [{ productoId: '', cantidad: 1, precioUnitario: '' }],
    observaciones: '',
  });

  const cargar = () => {
    api.get('/compras').then((res) => setOrdenes(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  useEffect(() => {
    if (modal) {
      Promise.all([api.get('/proveedores'), api.get('/productos')]).then(([pRes, prodRes]) => {
        setProveedores(pRes.data);
        setProductos(prodRes.data);
        setNuevaOrden((o) => ({ ...o, proveedorId: pRes.data[0]?.id || '' }));
      });
    }
  }, [modal]);

  const addItem = () => {
    setNuevaOrden((o) => ({ ...o, items: [...o.items, { productoId: '', cantidad: 1, precioUnitario: '' }] }));
  };

  const updateItem = (index, key, value) => {
    setNuevaOrden((o) => ({
      ...o,
      items: o.items.map((it, i) => (i === index ? { ...it, [key]: value } : it)),
    }));
  };

  const removeItem = (index) => {
    setNuevaOrden((o) => ({ ...o, items: o.items.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      proveedorId: nuevaOrden.proveedorId,
      observaciones: nuevaOrden.observaciones,
      items: nuevaOrden.items
        .filter((i) => i.productoId && i.cantidad > 0)
        .map((i) => ({
          productoId: i.productoId,
          cantidad: parseInt(i.cantidad, 10),
          precioUnitario: i.precioUnitario ? parseFloat(i.precioUnitario) : undefined,
        })),
    };
    if (payload.items.length === 0) return;
    await api.post('/compras', payload);
    setModal(false);
    setNuevaOrden({ proveedorId: '', items: [{ productoId: '', cantidad: 1, precioUnitario: '' }], observaciones: '' });
    cargar();
  };

  if (loading) return <p className="text-stone-500">Cargando...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Órdenes de compra</h1>
        <button
          type="button"
          onClick={() => setModal(true)}
          className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700"
        >
          Nueva orden
        </button>
      </div>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-100">
            <tr>
              <th className="text-left p-3">Número</th>
              <th className="text-left p-3">Proveedor</th>
              <th className="text-left p-3">Total</th>
              <th className="text-left p-3">Estado</th>
              <th className="text-left p-3">Fecha</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {ordenes.map((o) => (
              <tr key={o.id} className="border-t border-stone-200">
                <td className="p-3 font-medium">{o.numero}</td>
                <td className="p-3">{o.proveedor?.nombre}</td>
                <td className="p-3">${Number(o.total).toFixed(2)}</td>
                <td className="p-3">{o.estado}</td>
                <td className="p-3">{new Date(o.createdAt).toLocaleDateString('es-EC')}</td>
                <td className="p-3">
                  <Link to={`/admin/compras/${o.id}`} className="text-brand-600 hover:underline">
                    Ver / Recepcionar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-10 p-4 overflow-auto">
          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full p-6 my-8">
            <h2 className="text-xl font-bold mb-4">Nueva orden de compra</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Proveedor *</label>
                <select
                  value={nuevaOrden.proveedorId}
                  onChange={(e) => setNuevaOrden((o) => ({ ...o, proveedorId: e.target.value }))}
                  className="w-full border border-stone-300 rounded px-3 py-2"
                  required
                >
                  <option value="">Seleccionar</option>
                  {proveedores.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-stone-700">Items</label>
                  <button type="button" onClick={addItem} className="text-sm text-brand-600 hover:underline">
                    + Añadir
                  </button>
                </div>
                {nuevaOrden.items.map((it, i) => (
                  <div key={i} className="flex gap-2 items-center mb-2">
                    <select
                      value={it.productoId}
                      onChange={(e) => updateItem(i, 'productoId', e.target.value)}
                      className="flex-1 border border-stone-300 rounded px-3 py-2"
                      required
                    >
                      <option value="">Producto</option>
                      {productos.map((p) => (
                        <option key={p.id} value={p.id}>{p.codigo} — {p.nombre}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={it.cantidad}
                      onChange={(e) => updateItem(i, 'cantidad', e.target.value)}
                      className="w-20 border border-stone-300 rounded px-2 py-2"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Precio"
                      value={it.precioUnitario}
                      onChange={(e) => updateItem(i, 'precioUnitario', e.target.value)}
                      className="w-24 border border-stone-300 rounded px-2 py-2"
                    />
                    <button type="button" onClick={() => removeItem(i)} className="text-red-600 hover:underline">
                      Quitar
                    </button>
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Observaciones</label>
                <textarea
                  value={nuevaOrden.observaciones}
                  onChange={(e) => setNuevaOrden((o) => ({ ...o, observaciones: e.target.value }))}
                  className="w-full border border-stone-300 rounded px-3 py-2"
                  rows={2}
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700">
                  Crear orden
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
