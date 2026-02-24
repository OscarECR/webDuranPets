import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function HistorialVentas() {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const cargar = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (desde) params.set('desde', desde);
    if (hasta) params.set('hasta', hasta);
    api.get(`/ventas?${params}`).then((res) => setVentas(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Historial de ventas</h1>
      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="date"
          value={desde}
          onChange={(e) => setDesde(e.target.value)}
          className="border border-stone-300 rounded px-3 py-2"
        />
        <input
          type="date"
          value={hasta}
          onChange={(e) => setHasta(e.target.value)}
          className="border border-stone-300 rounded px-3 py-2"
        />
        <button onClick={cargar} className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700">
          Filtrar
        </button>
      </div>
      {loading ? (
        <p className="text-stone-500">Cargando...</p>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-stone-100">
              <tr>
                <th className="text-left p-3">Número</th>
                <th className="text-left p-3">Fecha</th>
                <th className="text-left p-3">Cliente</th>
                <th className="text-left p-3">Total</th>
                <th className="text-left p-3">Pago</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((v) => (
                <tr key={v.id} className="border-t border-stone-200">
                  <td className="p-3 font-medium">{v.numero}</td>
                  <td className="p-3">{new Date(v.createdAt).toLocaleString('es-EC')}</td>
                  <td className="p-3">
                    {v.cliente ? `${v.cliente.nombres} ${v.cliente.apellidos}` : '—'}
                  </td>
                  <td className="p-3">${Number(v.total).toFixed(2)}</td>
                  <td className="p-3">{v.tipoPago}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {ventas.length === 0 && (
            <p className="p-6 text-stone-500 text-center">No hay ventas en el período.</p>
          )}
        </div>
      )}
    </div>
  );
}
