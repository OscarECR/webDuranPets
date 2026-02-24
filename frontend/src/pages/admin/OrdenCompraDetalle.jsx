import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';

export default function OrdenCompraDetalle() {
  const { id } = useParams();
  const [orden, setOrden] = useState(null);
  const [factura, setFactura] = useState({ facturaNumero: '', facturaFecha: '' });
  const [recepcion, setRecepcion] = useState(false);
  const [itemsRecibir, setItemsRecibir] = useState({}); // { [itemId]: { cantidadRecibida, lote, fechaCaducidad } }
  const [loading, setLoading] = useState(true);

  const cargar = () => {
    api.get(`/compras/${id}`).then((res) => setOrden(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    cargar();
  }, [id]);

  const guardarFactura = async (e) => {
    e.preventDefault();
    await api.patch(`/compras/${id}/factura`, factura);
    cargar();
  };

  const recibirMercaderia = async (e) => {
    e.preventDefault();
    const items = orden.items.map((it) => {
      const data = itemsRecibir[it.id] || {};
      return {
        itemOrdenCompraId: it.id,
        id: it.id,
        cantidadRecibida: data.cantidadRecibida ?? it.cantidad,
        lote: data.lote?.trim() || undefined,
        fechaCaducidad: data.fechaCaducidad || undefined,
      };
    });
    await api.post(`/compras/${id}/recepcion`, { items });
    setRecepcion(false);
    setItemsRecibir({});
    cargar();
  };

  const setItemRecibir = (itemId, field, value) => {
    setItemsRecibir((prev) => ({
      ...prev,
      [itemId]: {
        ...(prev[itemId] || {}),
        [field]: value,
      },
    }));
  };
  const getItemRecibir = (itemId, field, defaultVal) => (itemsRecibir[itemId] || {})[field] ?? defaultVal;

  if (loading || !orden) return <p className="text-stone-500">Cargando...</p>;

  return (
    <div>
      <Link to="/admin/compras" className="text-brand-600 hover:underline mb-4 inline-block">
        ← Volver a compras
      </Link>
      <h1 className="text-2xl font-bold mb-2">Orden {orden.numero}</h1>
      <p className="text-stone-500 mb-6">Proveedor: {orden.proveedor?.nombre} · Estado: {orden.estado}</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-4">Factura proveedor</h2>
          <form onSubmit={guardarFactura} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Número factura</label>
              <input
                value={factura.facturaNumero}
                onChange={(e) => setFactura((f) => ({ ...f, facturaNumero: e.target.value }))}
                className="w-full border border-stone-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Fecha factura</label>
              <input
                type="date"
                value={factura.facturaFecha}
                onChange={(e) => setFactura((f) => ({ ...f, facturaFecha: e.target.value }))}
                className="w-full border border-stone-300 rounded px-3 py-2"
              />
            </div>
            <button type="submit" className="bg-stone-700 text-white px-4 py-2 rounded font-medium hover:bg-stone-800">
              Guardar factura
            </button>
          </form>
          {orden.facturaNumero && (
            <p className="mt-2 text-sm text-stone-600">Registrado: {orden.facturaNumero}</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          {!recepcion ? (
            <>
              <h2 className="font-semibold mb-4">Recepción de mercadería</h2>
              <p className="text-stone-600 text-sm mb-4">
                Al recibir la mercadería se actualizará el stock y el kardex automáticamente.
              </p>
              <button
                type="button"
                onClick={() => setRecepcion(true)}
                className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700"
              >
                Registrar recepción
              </button>
            </>
          ) : (
            <form onSubmit={recibirMercaderia}>
              <h2 className="font-semibold mb-4">Cantidad recibida, lote y caducidad por ítem</h2>
              <ul className="space-y-4 mb-4">
                {orden.items.map((it) => (
                  <li key={it.id} className="border border-stone-200 rounded-lg p-3 bg-stone-50">
                    <p className="font-medium text-stone-800 mb-2">{it.producto?.nombre} (pedido: {it.cantidad})</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs text-stone-500 mb-0.5">Cant. recibida</label>
                        <input
                          type="number"
                          min={0}
                          value={getItemRecibir(it.id, 'cantidadRecibida', it.cantidad)}
                          onChange={(e) => setItemRecibir(it.id, 'cantidadRecibida', parseInt(e.target.value, 10) || 0)}
                          className="w-full border border-stone-300 rounded px-2 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-stone-500 mb-0.5">Lote</label>
                        <input
                          type="text"
                          value={getItemRecibir(it.id, 'lote', '')}
                          onChange={(e) => setItemRecibir(it.id, 'lote', e.target.value)}
                          placeholder="Opcional"
                          className="w-full border border-stone-300 rounded px-2 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-stone-500 mb-0.5">Caducidad</label>
                        <input
                          type="date"
                          value={getItemRecibir(it.id, 'fechaCaducidad', '')}
                          onChange={(e) => setItemRecibir(it.id, 'fechaCaducidad', e.target.value || undefined)}
                          className="w-full border border-stone-300 rounded px-2 py-1.5"
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <button type="submit" className="bg-brand-600 text-white px-4 py-2 rounded font-medium hover:bg-brand-700">
                  Confirmar recepción
                </button>
                <button type="button" onClick={() => setRecepcion(false)} className="bg-stone-200 px-4 py-2 rounded font-medium hover:bg-stone-300">
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="mt-6 bg-white rounded-xl shadow overflow-hidden">
        <h2 className="font-semibold p-4 bg-stone-100">Items de la orden</h2>
        <table className="w-full">
          <thead className="bg-stone-50">
            <tr>
              <th className="text-left p-3">Producto</th>
              <th className="text-left p-3">Cantidad</th>
              <th className="text-left p-3">Recibido</th>
              <th className="text-left p-3">Lote / Caducidad</th>
              <th className="text-left p-3">P. unit.</th>
              <th className="text-left p-3">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {orden.items?.map((it) => {
              const recepcionItems = orden.recepciones?.flatMap((r) => r.items?.filter((ir) => ir.itemOrdenCompraId === it.id) || []) || [];
              const lastRec = recepcionItems[recepcionItems.length - 1];
              return (
                <tr key={it.id} className="border-t border-stone-200">
                  <td className="p-3">{it.producto?.nombre}</td>
                  <td className="p-3">{it.cantidad}</td>
                  <td className="p-3">{it.cantidadRecibida ?? 0}</td>
                  <td className="p-3 text-sm text-stone-600">
                    {lastRec?.lote || lastRec?.fechaCaducidad
                      ? [lastRec.lote, lastRec.fechaCaducidad ? new Date(lastRec.fechaCaducidad).toLocaleDateString('es-EC') : null].filter(Boolean).join(' · ')
                      : '—'}
                  </td>
                  <td className="p-3">${Number(it.precioUnitario).toFixed(2)}</td>
                  <td className="p-3">${Number(it.subtotal).toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="p-4 bg-stone-50 font-bold">
          Total: ${Number(orden.total).toFixed(2)}
        </div>
      </div>
    </div>
  );
}
