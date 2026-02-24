import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function PanelVentas() {
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [busquedaCliente, setBusquedaCliente] = useState('');
  const [busquedaProducto, setBusquedaProducto] = useState('');
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [items, setItems] = useState([]);
  const [tipoPago, setTipoPago] = useState('EFECTIVO');
  const [descuento, setDescuento] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ultimaVenta, setUltimaVenta] = useState(null);

  useEffect(() => {
    if (busquedaCliente.length >= 2) {
      api.get(`/clientes/buscar?q=${encodeURIComponent(busquedaCliente)}`).then((res) => setClientes(res.data));
    } else {
      setClientes([]);
    }
  }, [busquedaCliente]);

  useEffect(() => {
    api.get('/productos?activo=true').then((res) => setProductos(res.data));
  }, []);

  const productosFiltrados = busquedaProducto
    ? productos.filter(
        (p) =>
          p.nombre.toLowerCase().includes(busquedaProducto.toLowerCase()) ||
          p.codigo.toLowerCase().includes(busquedaProducto.toLowerCase())
      )
    : productos;

  const addProducto = (p, qty = 1) => {
    setItems((prev) => {
      const exists = prev.find((i) => i.productoId === p.id);
      if (exists) {
        return prev.map((i) => (i.productoId === p.id ? { ...i, cantidad: i.cantidad + qty } : i));
      }
      return [...prev, { productoId: p.id, producto: p, cantidad: qty }];
    });
  };

  const setCantidad = (productoId, cantidad) => {
    if (cantidad < 1) {
      setItems((prev) => prev.filter((i) => i.productoId !== productoId));
      return;
    }
    setItems((prev) => prev.map((i) => (i.productoId === productoId ? { ...i, cantidad } : i)));
  };

  const subtotal = items.reduce((s, i) => s + Number(i.producto?.precioVenta || 0) * i.cantidad, 0);
  const total = Math.max(0, subtotal - Number(descuento));

  const procesarVenta = async () => {
    if (items.length === 0) {
      setError('Añade al menos un producto');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/ventas', {
        clienteId: clienteSeleccionado?.id || null,
        items: items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
        tipoPago,
        descuento,
      });
      setUltimaVenta(data);
      setItems([]);
      setClienteSeleccionado(null);
      setDescuento(0);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar venta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <h1 className="text-2xl font-bold mb-4">Punto de venta</h1>
        <div className="mb-4">
          <label className="block text-sm font-medium text-stone-700 mb-1">Cliente (opcional)</label>
          <input
            type="text"
            value={busquedaCliente}
            onChange={(e) => setBusquedaCliente(e.target.value)}
            placeholder="Buscar por cédula, nombre o email..."
            className="w-full border border-stone-300 rounded px-3 py-2"
          />
          {clientes.length > 0 && (
            <ul className="mt-1 bg-white border border-stone-200 rounded shadow max-h-40 overflow-auto">
              {clientes.map((c) => (
                <li
                  key={c.id}
                  className="px-3 py-2 hover:bg-stone-100 cursor-pointer"
                  onClick={() => {
                    setClienteSeleccionado(c);
                    setBusquedaCliente('');
                    setClientes([]);
                  }}
                >
                  {c.nombres} {c.apellidos} {c.cedula && `· ${c.cedula}`}
                </li>
              ))}
            </ul>
          )}
          {clienteSeleccionado && (
            <p className="text-sm text-brand-600 mt-1">
              Cliente: {clienteSeleccionado.nombres} {clienteSeleccionado.apellidos}
              <button type="button" onClick={() => setClienteSeleccionado(null)} className="ml-2 text-red-600 hover:underline">
                Quitar
              </button>
            </p>
          )}
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-stone-700 mb-1">Buscar producto</label>
          <input
            type="text"
            value={busquedaProducto}
            onChange={(e) => setBusquedaProducto(e.target.value)}
            placeholder="Nombre o código..."
            className="w-full border border-stone-300 rounded px-3 py-2"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-96 overflow-auto">
          {productosFiltrados.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => addProducto(p)}
              disabled={p.stock < 1}
              className="bg-white border border-stone-200 rounded p-2 text-left hover:bg-brand-50 disabled:opacity-50"
            >
              <p className="font-medium text-sm truncate">{p.nombre}</p>
              <p className="text-brand-600 text-sm">${Number(p.precioVenta).toFixed(2)} · Stock: {p.stock}</p>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="bg-white rounded-xl shadow p-6 sticky top-4">
          <h2 className="font-bold mb-4">Comprobante</h2>
          {ultimaVenta && (
            <p className="text-green-600 text-sm mb-2">Última venta: {ultimaVenta.numero} — ${Number(ultimaVenta.total).toFixed(2)}</p>
          )}
          <div className="max-h-60 overflow-auto mb-4">
            {items.length === 0 ? (
              <p className="text-stone-500 text-sm">Sin productos</p>
            ) : (
              <ul>
                {items.map((i) => (
                  <li key={i.productoId} className="flex justify-between text-sm py-1">
                    <span>{i.producto?.nombre} x{i.cantidad}</span>
                    <span>${(Number(i.producto?.precioVenta) * i.cantidad).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Descuento</span>
              <input
                type="number"
                min={0}
                value={descuento}
                onChange={(e) => setDescuento(parseFloat(e.target.value) || 0)}
                className="w-20 border border-stone-300 rounded px-2 py-1 text-right"
              />
            </div>
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-stone-700 mb-1">Forma de pago</label>
            <select
              value={tipoPago}
              onChange={(e) => setTipoPago(e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2"
            >
              <option value="EFECTIVO">Efectivo</option>
              <option value="TRANSFERENCIA">Transferencia</option>
              <option value="TARJETA">Tarjeta</option>
            </select>
          </div>
          {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
          <button
            type="button"
            onClick={procesarVenta}
            disabled={loading || items.length === 0}
            className="w-full bg-brand-600 text-white py-3 rounded font-medium hover:bg-brand-700 disabled:opacity-50"
          >
            {loading ? 'Procesando...' : 'Procesar venta'}
          </button>
        </div>
      </div>
    </div>
  );
}
