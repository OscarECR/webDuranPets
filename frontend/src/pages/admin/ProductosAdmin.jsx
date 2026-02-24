import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function ProductosAdmin() {
  const [productos, setProductos] = useState([]);
  const [criticos, setCriticos] = useState([]);
  const [loading, setLoading] = useState(true);

  const cargar = () => {
    Promise.all([api.get('/productos'), api.get('/productos/stock-critico')])
      .then(([res1, res2]) => {
        setProductos(res1.data);
        setCriticos(res2.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  if (loading) return <p className="text-stone-500">Cargando...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Productos</h1>
        <Link to="/admin/productos/nuevo" className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700">
          Nuevo producto
        </Link>
      </div>
      {criticos.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="font-medium text-amber-800">⚠️ Stock crítico ({criticos.length} productos)</p>
          <p className="text-sm text-amber-700">
            {criticos.map((p) => p.nombre).join(', ')}
          </p>
        </div>
      )}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-100">
            <tr>
              <th className="text-left p-3">Código</th>
              <th className="text-left p-3">Nombre</th>
              <th className="text-left p-3">Precio</th>
              <th className="text-left p-3">Stock</th>
              <th className="text-left p-3">Mínimo</th>
              <th className="text-left p-3">Estado</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className="border-t border-stone-200">
                <td className="p-3">{p.codigo}</td>
                <td className="p-3">{p.nombre}</td>
                <td className="p-3">${Number(p.precioVenta).toFixed(2)}</td>
                <td className="p-3">
                  <span className={p.stock <= p.stockMinimo ? 'text-red-600 font-medium' : ''}>{p.stock}</span>
                </td>
                <td className="p-3">{p.stockMinimo}</td>
                <td className="p-3">{p.activo ? 'Activo' : 'Inactivo'}</td>
                <td className="p-3">
                  <Link to={`/admin/productos/${p.id}/editar`} className="text-brand-600 hover:underline mr-2">
                    Editar
                  </Link>
                  <Link to={`/admin/inventario/kardex/${p.id}`} className="text-stone-600 hover:underline">
                    Kardex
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
