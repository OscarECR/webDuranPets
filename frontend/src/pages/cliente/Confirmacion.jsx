import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';

export default function Confirmacion() {
  const { pedidoId } = useParams();
  const [pedido, setPedido] = useState(null);

  useEffect(() => {
    api.get(`/pedidos/${pedidoId}`).then((res) => setPedido(res.data)).catch(() => setPedido(null));
  }, [pedidoId]);

  if (!pedido) {
    return (
      <div className="container mx-auto px-4 py-16 flex flex-col items-center">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin" />
        <p className="mt-4 text-stone-500">Cargando pedido...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-lg text-center animate-fade-in">
      <div className="card p-8 shadow-card-hover">
        <div className="w-20 h-20 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-4xl font-bold mx-auto mb-6">
          ✓
        </div>
        <h1 className="font-display text-2xl font-bold text-stone-800 mb-2">¡Pedido registrado!</h1>
        <p className="text-stone-600 mb-6">
          Número de pedido: <strong className="text-brand-600">{pedido.numero}</strong>
        </p>
        <div className="bg-stone-50 rounded-xl p-6 text-left mb-8">
          <p><strong>Total:</strong> ${Number(pedido.total).toFixed(2)}</p>
          <p className="mt-1"><strong>Estado:</strong> {pedido.estado}</p>
          <p className="mt-1"><strong>Forma de pago:</strong> {pedido.tipoPago}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/mis-pedidos" className="btn-primary">
            Ver mis pedidos
          </Link>
          <Link to="/catalogo" className="btn-secondary">
            Seguir comprando
          </Link>
          <a
            href={(() => {
              const lineas = [`Pedido Durán Pets: ${pedido.numero}`, `Total: $${Number(pedido.total).toFixed(2)}`];
              (pedido.items || []).forEach((i) => lineas.push(`• ${i.producto?.nombre || 'Producto'} x${i.cantidad} $${Number(i.subtotal || 0).toFixed(2)}`));
              return `https://api.whatsapp.com/send?text=${encodeURIComponent(lineas.join('\n'))}`;
            })()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-xl px-6 py-3 font-semibold border-2 border-green-600 text-green-700 bg-white hover:bg-green-50 transition-all"
          >
            Compartir por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
