import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useCarritoStore } from '../../store/carritoStore';

export default function Checkout() {
  const { items, total, clear } = useCarritoStore();
  const [tipoPago, setTipoPago] = useState('TRANSFERENCIA');
  const [direccionEnvio, setDireccionEnvio] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        items: items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
        tipoPago,
        direccionEnvio: direccionEnvio || undefined,
      };
      const { data } = await api.post('/pedidos', payload);
      clear();
      navigate(`/confirmacion/${data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al procesar el pedido');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/carrito');
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-stone-800 mb-2">Checkout</h1>
      <p className="text-stone-600 mb-8">Completa tu pedido</p>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}
        <div className="card p-6">
          <label className="block text-sm font-medium text-stone-700 mb-2">Dirección de envío (opcional)</label>
          <input
            type="text"
            value={direccionEnvio}
            onChange={(e) => setDireccionEnvio(e.target.value)}
            placeholder="Si no indicas, usaremos la de tu perfil"
            className="input-field"
          />
        </div>
        <div className="card p-6">
          <label className="block text-sm font-medium text-stone-700 mb-3">Forma de pago</label>
          <div className="flex flex-wrap gap-4">
            {[
              { value: 'EFECTIVO', label: 'Efectivo' },
              { value: 'TRANSFERENCIA', label: 'Transferencia' },
              { value: 'TARJETA', label: 'Tarjeta' },
            ].map((t) => (
              <label
                key={t.value}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all ${
                  tipoPago === t.value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <input type="radio" name="tipoPago" value={t.value} checked={tipoPago === t.value} onChange={() => setTipoPago(t.value)} className="sr-only" />
                {t.label}
              </label>
            ))}
          </div>
        </div>
        <div className="card p-6 bg-brand-50/50 border border-brand-100">
          <p className="font-semibold text-stone-800">Resumen</p>
          <p className="mt-1 text-stone-600">{items.length} producto(s) · Total: <strong className="text-brand-600">${total().toFixed(2)}</strong></p>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
          {loading ? 'Procesando...' : 'Confirmar pedido'}
        </button>
      </form>
    </div>
  );
}
