import { Link } from 'react-router-dom';
import { useCarritoStore } from '../../store/carritoStore';
import { imagenProducto, IMAGEN_FUNDA_FALLBACK } from '../../lib/imagenes';

export default function Carrito() {
  const { items, removeItem, setCantidad, total, clear } = useCarritoStore();

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 lg:px-6 py-12 max-w-lg text-center animate-fade-in">
        <div className="card p-12">
          <span className="text-6xl block mb-4" aria-hidden>🛒</span>
          <h2 className="font-display text-2xl font-bold text-stone-800">Tu carrito está vacío</h2>
          <p className="mt-2 text-stone-600">Añade productos desde el catálogo y vuelve cuando quieras pagar.</p>
          <Link to="/catalogo" className="btn-primary mt-8 inline-flex">
            Ir al catálogo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 lg:px-6 py-8 lg:py-10 max-w-4xl animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-stone-800 mb-2">Carrito</h1>
      <p className="text-stone-600 mb-8">{items.length} producto(s) en tu carrito</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((i) => (
            <div key={i.productoId} className="card p-4 flex flex-col sm:flex-row gap-4 sm:items-center">
              <div className="w-full sm:w-24 h-24 rounded-xl bg-stone-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                <img
                  src={imagenProducto(i.producto, 0)}
                  alt={i.producto?.nombre}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = IMAGEN_FUNDA_FALLBACK; e.target.onerror = null; }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/producto/${i.productoId}`} className="font-semibold text-stone-800 hover:text-brand-600 transition-colors line-clamp-2">
                  {i.producto?.nombre}
                </Link>
                <p className="text-brand-600 font-semibold mt-0.5">${Number(i.producto?.precioVenta || 0).toFixed(2)} c/u</p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="flex items-center rounded-lg border border-stone-300 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setCantidad(i.productoId, i.cantidad - 1)}
                    className="w-9 h-9 flex items-center justify-center text-stone-500 hover:bg-stone-100 transition-colors font-bold"
                    aria-label="Menos"
                  >
                    −
                  </button>
                  <span className="w-10 h-9 flex items-center justify-center font-semibold text-stone-800 border-x border-stone-200">
                    {i.cantidad}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCantidad(i.productoId, i.cantidad + 1)}
                    className="w-9 h-9 flex items-center justify-center text-stone-500 hover:bg-stone-100 transition-colors font-bold"
                    aria-label="Más"
                  >
                    +
                  </button>
                </div>
                <p className="font-bold text-stone-800 w-20 text-right">
                  ${(Number(i.producto?.precioVenta || 0) * i.cantidad).toFixed(2)}
                </p>
                <button
                  type="button"
                  onClick={() => removeItem(i.productoId)}
                  className="text-red-600 hover:text-red-700 text-sm font-medium p-2 rounded-lg hover:bg-red-50 transition-colors"
                  aria-label="Quitar"
                >
                  Quitar
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-display font-semibold text-lg text-stone-800 mb-4">Resumen</h2>
            <div className="flex justify-between text-stone-600 mb-2">
              <span>Subtotal ({items.reduce((s, i) => s + i.cantidad, 0)} productos)</span>
              <span className="font-medium text-stone-800">${total().toFixed(2)}</span>
            </div>
            <p className="text-sm text-stone-500 mt-4">El envío se calcula en el checkout.</p>
            <div className="mt-6 space-y-3">
              <Link to="/checkout" className="btn-primary w-full block text-center">
                Proceder al pago
              </Link>
              <button
                type="button"
                onClick={clear}
                className="w-full py-2.5 text-stone-600 hover:text-red-600 font-medium transition-colors"
              >
                Vaciar carrito
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
