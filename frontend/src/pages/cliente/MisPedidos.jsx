import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function MisPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/pedidos/mis-pedidos').then((res) => setPedidos(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-stone-500">Cargando...</p>;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Mis pedidos</h1>
      {pedidos.length === 0 ? (
        <p className="text-stone-600">Aún no tienes pedidos.</p>
      ) : (
        <div className="space-y-4">
          {pedidos.map((p) => (
            <div key={p.id} className="bg-white rounded-xl shadow p-4 flex flex-wrap justify-between items-center">
              <div>
                <p className="font-bold">{p.numero}</p>
                <p className="text-sm text-stone-500">{new Date(p.createdAt).toLocaleDateString('es-EC')}</p>
                <p className="text-brand-700 font-medium">${Number(p.total).toFixed(2)} · {p.estado}</p>
              </div>
              <Link to={`/confirmacion/${p.id}`} className="text-brand-600 hover:underline">
                Ver detalle
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
