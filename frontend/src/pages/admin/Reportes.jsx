import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function Reportes() {
  const [tab, setTab] = useState('ventas');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [ventas, setVentas] = useState(null);
  const [topProductos, setTopProductos] = useState([]);
  const [stockCritico, setStockCritico] = useState([]);
  const [bajaRotacion, setBajaRotacion] = useState([]);
  const [margen, setMargen] = useState([]);
  const [productosPorCaducar, setProductosPorCaducar] = useState([]);
  const [caducidadHasta, setCaducidadHasta] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 90); return d.toISOString().slice(0, 10); });
  const [loading, setLoading] = useState(false);

  const cargarVentas = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (desde) params.set('desde', desde);
    if (hasta) params.set('hasta', hasta);
    params.set('agrupar', 'dia');
    api.get(`/reportes/ventas?${params}`)
      .then((res) => setVentas(res.data))
      .finally(() => setLoading(false));
  };

  const cargarTop = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (desde) params.set('desde', desde);
    if (hasta) params.set('hasta', hasta);
    api.get(`/reportes/top-productos?${params}`)
      .then((res) => setTopProductos(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api.get('/reportes/stock-critico').then((res) => setStockCritico(res.data));
  }, []);

  useEffect(() => {
    api.get('/reportes/baja-rotacion').then((res) => setBajaRotacion(res.data));
  }, []);

  useEffect(() => {
    api.get('/reportes/margen').then((res) => setMargen(res.data));
  }, []);

  const cargarProductosPorCaducar = () => {
    setLoading(true);
    api.get(`/reportes/productos-por-caducar?hasta=${caducidadHasta}`)
      .then((res) => setProductosPorCaducar(res.data))
      .finally(() => setLoading(false));
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Reportes</h1>
      <div className="flex flex-wrap gap-2 mb-6">
        {['ventas', 'top', 'stock', 'rotacion', 'margen', 'caducidad'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded font-medium ${
              tab === t ? 'bg-brand-600 text-white' : 'bg-stone-200 text-stone-800 hover:bg-stone-300'
            }`}
          >
            {t === 'ventas' && 'Ventas'}
            {t === 'top' && 'Top productos'}
            {t === 'stock' && 'Stock crítico'}
            {t === 'rotacion' && 'Baja rotación'}
            {t === 'margen' && 'Margen'}
            {t === 'caducidad' && 'Por caducar'}
          </button>
        ))}
      </div>

      {tab === 'ventas' && (
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex flex-wrap gap-4 mb-4">
            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="border border-stone-300 rounded px-3 py-2" />
            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="border border-stone-300 rounded px-3 py-2" />
            <button onClick={cargarVentas} disabled={loading} className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700 disabled:opacity-50">
              Cargar
            </button>
          </div>
          {ventas && (
            <>
              <p className="font-medium">Total ventas: ${ventas.totalVentas?.toFixed(2) ?? 0} · Cantidad: {ventas.cantidadVentas ?? 0}</p>
              {ventas.porDia?.length > 0 && (
                <table className="w-full mt-4">
                  <thead><tr><th className="text-left p-2">Fecha</th><th className="text-left p-2">Total</th><th className="text-left p-2">Ventas</th></tr></thead>
                  <tbody>
                    {ventas.porDia.map((d) => (
                      <tr key={d.fecha} className="border-t"><td className="p-2">{d.fecha}</td><td className="p-2">${d.total?.toFixed(2)}</td><td className="p-2">{d.cantidad}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'top' && (
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex gap-4 mb-4">
            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="border border-stone-300 rounded px-3 py-2" />
            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="border border-stone-300 rounded px-3 py-2" />
            <button onClick={cargarTop} disabled={loading} className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700 disabled:opacity-50">
              Cargar
            </button>
          </div>
          <table className="w-full">
            <thead className="bg-stone-100"><tr><th className="text-left p-3">Producto</th><th className="text-left p-3">Cant. vendida</th><th className="text-left p-3">Total $</th></tr></thead>
            <tbody>
              {topProductos.map((t, i) => (
                <tr key={i} className="border-t"><td className="p-3">{t.producto?.nombre}</td><td className="p-3">{t.cantidadVendida}</td><td className="p-3">${t.totalVendido?.toFixed(2)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'stock' && (
        <div className="bg-white rounded-xl shadow p-6">
          <p className="font-medium mb-4">Productos con stock ≤ stock mínimo</p>
          <table className="w-full">
            <thead className="bg-stone-100"><tr><th className="text-left p-3">Producto</th><th className="text-left p-3">Stock</th><th className="text-left p-3">Mínimo</th></tr></thead>
            <tbody>
              {stockCritico.map((p) => (
                <tr key={p.id} className="border-t"><td className="p-3">{p.nombre}</td><td className="p-3 text-red-600">{p.stock}</td><td className="p-3">{p.stockMinimo}</td></tr>
              ))}
            </tbody>
          </table>
          {stockCritico.length === 0 && <p className="text-stone-500">Ninguno.</p>}
        </div>
      )}

      {tab === 'rotacion' && (
        <div className="bg-white rounded-xl shadow p-6">
          <p className="font-medium mb-4">Baja rotación (últimos 30 días, menos de 3 unidades vendidas)</p>
          <table className="w-full">
            <thead className="bg-stone-100"><tr><th className="text-left p-3">Producto</th><th className="text-left p-3">Vendido</th></tr></thead>
            <tbody>
              {bajaRotacion.map((p) => (
                <tr key={p.id} className="border-t"><td className="p-3">{p.nombre}</td><td className="p-3">{p.cantidadVendida}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'margen' && (
        <div className="bg-white rounded-xl shadow p-6">
          <p className="font-medium mb-4">Margen (precio venta - costo)</p>
          <table className="w-full">
            <thead className="bg-stone-100"><tr><th className="text-left p-3">Producto</th><th className="text-left p-3">Venta</th><th className="text-left p-3">Costo</th><th className="text-left p-3">Margen %</th></tr></thead>
            <tbody>
              {margen.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="p-3">{p.nombre}</td>
                  <td className="p-3">${Number(p.precioVenta).toFixed(2)}</td>
                  <td className="p-3">${Number(p.precioCosto || 0).toFixed(2)}</td>
                  <td className="p-3">{Number(p.margenPct).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'caducidad' && (
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex flex-wrap gap-4 mb-4">
            <label className="flex items-center gap-2">
              <span className="text-sm font-medium">Caducar antes de:</span>
              <input type="date" value={caducidadHasta} onChange={(e) => setCaducidadHasta(e.target.value)} className="border border-stone-300 rounded px-3 py-2" />
            </label>
            <button onClick={cargarProductosPorCaducar} disabled={loading} className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700 disabled:opacity-50">
              Cargar
            </button>
          </div>
          <p className="font-medium mb-4">Productos con lote/caducidad registrados en recepción (por fecha de caducidad)</p>
          <table className="w-full">
            <thead className="bg-stone-100"><tr><th className="text-left p-3">Producto</th><th className="text-left p-3">Lote</th><th className="text-left p-3">Caducidad</th><th className="text-left p-3">Cant.</th></tr></thead>
            <tbody>
              {productosPorCaducar.map((r, i) => (
                <tr key={i} className="border-t">
                  <td className="p-3">{r.producto?.nombre}</td>
                  <td className="p-3">{r.lote || '—'}</td>
                  <td className="p-3">{r.fechaCaducidad ? new Date(r.fechaCaducidad).toLocaleDateString('es-EC') : '—'}</td>
                  <td className="p-3">{r.cantidadRecibida}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {productosPorCaducar.length === 0 && !loading && <p className="text-stone-500">No hay registros con caducidad en el período, o no se ha cargado el reporte.</p>}
        </div>
      )}
    </div>
  );
}
