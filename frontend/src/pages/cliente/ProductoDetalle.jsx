import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { useCarritoStore } from '../../store/carritoStore';
import { imagenProducto, IMAGEN_FUNDA_FALLBACK } from '../../lib/imagenes';

export default function ProductoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const addItem = useCarritoStore((s) => s.addItem);

  useEffect(() => {
    api.get(`/productos/${id}`).then((res) => setProducto(res.data)).catch(() => setProducto(null));
  }, [id]);

  const handleAdd = () => {
    addItem(producto, cantidad);
    navigate('/carrito');
  };

  if (!producto) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin" />
        <p className="mt-4 text-stone-500">Cargando producto...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 lg:px-6 py-10 lg:py-12 max-w-5xl animate-fade-in">
      <nav className="text-sm text-stone-500 mb-8">
        <Link to="/catalogo" className="hover:text-brand-600 transition-colors">Catálogo</Link>
        <span className="mx-2">/</span>
        <span className="text-stone-700 line-clamp-1">{producto.nombre}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
        <div className="bg-white rounded-3xl overflow-hidden border border-stone-100 shadow-card aspect-square lg:aspect-auto lg:min-h-[420px] bg-stone-50">
          <img
            src={imagenProducto(producto, 0)}
            alt={producto.nombre}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = IMAGEN_FUNDA_FALLBACK; e.target.onerror = null; }}
          />
        </div>

        <div>
          <span className="text-sm font-semibold text-brand-600 uppercase tracking-wide">{producto.marca?.nombre} · {producto.categoria?.nombre}</span>
          <h1 className="font-display text-2xl lg:text-4xl font-bold text-stone-800 mt-2 leading-tight">
            {producto.nombre}
          </h1>
          <p className="text-stone-500 mt-2">Código: {producto.codigo}</p>

          {producto.descripcion && (
            <p className="mt-6 text-stone-600 leading-relaxed">{producto.descripcion}</p>
          )}

          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 rounded-xl text-stone-700 font-medium">
              Peso: {producto.peso || producto.unidad}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 rounded-xl text-stone-700 font-medium">
              Etapa: {producto.etapa || 'Todos'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-50 text-brand-700 rounded-xl font-semibold">
              Stock: {producto.stock} disponibles
            </span>
          </div>

          <p className="mt-8 text-3xl lg:text-4xl font-bold text-brand-600">${Number(producto.precioVenta).toFixed(2)}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-xl border border-stone-300 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                className="w-12 h-12 flex items-center justify-center text-stone-500 hover:bg-stone-100 transition-colors font-bold text-xl"
                aria-label="Menos"
              >
                −
              </button>
              <input
                type="number"
                min={1}
                max={producto.stock}
                value={cantidad}
                onChange={(e) => setCantidad(Math.min(producto.stock, Math.max(1, parseInt(e.target.value, 10) || 1)))}
                className="w-16 h-12 text-center border-0 border-x border-stone-200 font-semibold text-stone-800 focus:ring-0 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCantidad((c) => Math.min(producto.stock, c + 1))}
                className="w-12 h-12 flex items-center justify-center text-stone-500 hover:bg-stone-100 transition-colors font-bold text-xl"
                aria-label="Más"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={producto.stock < 1}
              className="btn-primary flex-1 min-w-[200px] disabled:opacity-50"
            >
              Añadir al carrito
            </button>
          </div>

          <div className="mt-10 pt-6 border-t border-stone-200 flex flex-wrap gap-6 text-sm text-stone-500">
            <span className="flex items-center gap-2">✓ Envíos en Durán</span>
            <span className="flex items-center gap-2">✓ Marcas reconocidas</span>
          </div>
        </div>
      </div>
    </div>
  );
}
