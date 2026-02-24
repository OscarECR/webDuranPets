import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';

export default function Kardex() {
  const { productoId } = useParams();
  const [producto, setProducto] = useState(null);
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/productos/${productoId}`),
      api.get(`/inventario/kardex/${productoId}`),
    ])
      .then(([pRes, kRes]) => {
        setProducto(pRes.data);
        setMovimientos(kRes.data);
      })
      .finally(() => setLoading(false));
  }, [productoId]);

  if (loading || !producto) return <p className="text-stone-500">Cargando...</p>;

  return (
    <div>
      <Link to="/admin/inventario" className="text-brand-600 hover:underline mb-4 inline-block">
        ← Volver a inventario
      </Link>
      <h1 className="text-2xl font-bold mb-2">Kardex: {producto.nombre}</h1>
      <p className="text-stone-500 mb-6">Código: {producto.codigo} · Stock actual: {producto.stock}</p>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-100">
            <tr>
              <th className="text-left p-3">Fecha</th>
              <th className="text-left p-3">Tipo</th>
              <th className="text-left p-3">Cantidad</th>
              <th className="text-left p-3">Stock anterior</th>
              <th className="text-left p-3">Stock nuevo</th>
              <th className="text-left p-3">Motivo</th>
              <th className="text-left p-3">Referencia</th>
            </tr>
          </thead>
          <tbody>
            {movimientos.map((m) => (
              <tr key={m.id} className="border-t border-stone-200">
                <td className="p-3">{new Date(m.createdAt).toLocaleString('es-EC')}</td>
                <td className="p-3">{m.tipo}</td>
                <td className="p-3">
                  <span className={m.cantidad >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {m.cantidad >= 0 ? '+' : ''}{m.cantidad}
                  </span>
                </td>
                <td className="p-3">{m.stockAnterior}</td>
                <td className="p-3">{m.stockNuevo}</td>
                <td className="p-3">{m.motivo || '—'}</td>
                <td className="p-3">{m.referencia || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {movimientos.length === 0 && (
          <p className="p-6 text-stone-500 text-center">Sin movimientos registrados.</p>
        )}
      </div>
    </div>
  );
}
