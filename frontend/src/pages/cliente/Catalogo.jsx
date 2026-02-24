import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useCarritoStore } from '../../store/carritoStore';
import { imagenProducto, IMAGEN_FUNDA_FALLBACK } from '../../lib/imagenes';

export default function Catalogo() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [filtros, setFiltros] = useState({ busqueda: '', categoria: '', marca: '', peso: '', etapa: '' });
  const [loading, setLoading] = useState(true);
  const [errorApi, setErrorApi] = useState(null);
  const addItem = useCarritoStore((s) => s.addItem);

  useEffect(() => {
    api.get('/categorias').then((r) => setCategorias(r.data)).catch(() => setCategorias([]));
    api.get('/marcas').then((r) => setMarcas(r.data)).catch(() => setMarcas([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setErrorApi(null);
    const params = new URLSearchParams();
    if (filtros.busqueda) params.set('busqueda', filtros.busqueda);
    if (filtros.categoria) params.set('categoria', filtros.categoria);
    if (filtros.marca) params.set('marca', filtros.marca);
    if (filtros.peso) params.set('peso', filtros.peso);
    if (filtros.etapa) params.set('etapa', filtros.etapa);
    params.set('activo', 'true');
    api.get(`/productos?${params}`)
      .then((res) => {
        setProductos(Array.isArray(res.data) ? res.data : []);
        setErrorApi(null);
      })
      .catch((err) => {
        setProductos([]);
        setErrorApi(err?.message || err?.response?.data?.error || 'No se pudo conectar con el servidor.');
      })
      .finally(() => setLoading(false));
  }, [filtros]);

  const updateFiltro = (key, value) => setFiltros((f) => ({ ...f, [key]: value }));

  return (
    <div className="container mx-auto px-4 lg:px-6 py-10 lg:py-12 max-w-6xl animate-fade-in">
      <div className="mb-10">
        <p className="text-brand-600 font-semibold uppercase tracking-wider text-sm mb-2">Productos</p>
        <h1 className="font-display text-3xl lg:text-4xl font-bold text-stone-800">Catálogo</h1>
        <p className="mt-2 text-stone-600 max-w-2xl">Fundas de alimento para tu mascota. Purina, Dog Chow, Pedigree, Nutra Pro, Avant, Pro Plan, Procat y más.</p>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-card p-5 lg:p-6 mb-10">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Buscar por nombre o código..."
            value={filtros.busqueda}
            onChange={(e) => updateFiltro('busqueda', e.target.value)}
            className="input-field flex-1 min-w-[200px] max-w-sm"
          />
          <select
            value={filtros.categoria}
            onChange={(e) => updateFiltro('categoria', e.target.value)}
            className="input-field w-auto min-w-[160px]"
          >
            <option value="">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
          <select
            value={filtros.marca}
            onChange={(e) => updateFiltro('marca', e.target.value)}
            className="input-field w-auto min-w-[140px]"
          >
            <option value="">Todas las marcas</option>
            {marcas.map((m) => (
              <option key={m.id} value={m.id}>{m.nombre}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Peso (ej. 1kg)"
            value={filtros.peso}
            onChange={(e) => updateFiltro('peso', e.target.value)}
            className="input-field w-28"
          />
          <select
            value={filtros.etapa}
            onChange={(e) => updateFiltro('etapa', e.target.value)}
            className="input-field w-auto min-w-[120px]"
          >
            <option value="">Etapa</option>
            <option value="cachorro">Cachorro</option>
            <option value="adulto">Adulto</option>
            <option value="senior">Senior</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin" />
          <p className="mt-4 text-stone-500">Cargando productos...</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 lg:gap-6">
          {productos.map((p, i) => (
            <div
              key={p.id}
              className="bg-white rounded-3xl border border-stone-100 shadow-card overflow-hidden flex flex-col hover:shadow-card-hover hover:border-brand-100 hover:-translate-y-1 transition-all duration-300 animate-fade-in-up"
              style={{ animationDelay: `${Math.min(i * 0.04, 0.25)}s` }}
            >
              <Link to={`/producto/${p.id}`} className="block relative aspect-square overflow-hidden bg-stone-50 group">
                <img
                  src={imagenProducto(p, i)}
                  alt={p.nombre}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => { e.target.src = IMAGEN_FUNDA_FALLBACK; e.target.onerror = null; }}
                />
                {p.stock <= p.stockMinimo && p.stock > 0 && (
                  <span className="absolute top-2 left-2 bg-amber-500 text-white text-xs font-semibold px-2.5 py-1 rounded-lg shadow-sm">
                    Últimas unidades
                  </span>
                )}
                {p.stock < 1 && (
                  <span className="absolute top-2 left-2 bg-stone-500 text-white text-xs font-semibold px-2.5 py-1 rounded-lg shadow-sm">
                    Sin stock
                  </span>
                )}
              </Link>
              <div className="p-5 flex-1 flex flex-col">
                <Link to={`/producto/${p.id}`} className="font-semibold text-stone-800 hover:text-brand-600 transition-colors line-clamp-2 leading-snug">
                  {p.nombre}
                </Link>
                <p className="text-sm text-stone-500 mt-1">{p.marca?.nombre} · {p.peso || p.unidad}</p>
                <p className="mt-3 text-xl font-bold text-brand-600">${Number(p.precioVenta).toFixed(2)}</p>
                <p className="text-sm text-stone-500 mt-1">Disponible: {p.stock}</p>
                <button
                  type="button"
                  onClick={() => addItem(p, 1)}
                  disabled={p.stock < 1}
                  className="mt-4 btn-primary w-full py-3 text-sm disabled:opacity-50 rounded-xl"
                >
                  Añadir al carrito
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && productos.length === 0 && (
        <div className="bg-white rounded-3xl border border-stone-100 shadow-card p-10 sm:p-14 text-center max-w-lg mx-auto">
          {errorApi ? (
            <>
              <p className="text-4xl mb-4" aria-hidden>⚠️</p>
              <p className="text-stone-800 font-semibold text-lg">No se pudieron cargar los productos</p>
              <p className="mt-2 text-stone-600 text-sm">{errorApi}</p>
              <p className="mt-4 text-stone-600 text-sm">
                Asegúrate de tener el backend encendido. En una terminal, dentro de la carpeta <strong>backend</strong> ejecuta:
              </p>
              <code className="block mt-2 bg-stone-100 px-3 py-2 rounded text-left text-sm">npm run dev</code>
            </>
          ) : (
            <>
              <p className="text-5xl mb-4" aria-hidden>📦</p>
              <p className="text-stone-800 font-semibold text-lg">No hay productos en la base de datos</p>
              <p className="mt-2 text-stone-600 text-sm">
                Para cargar productos de ejemplo (Purina, Dog Chow, Pedigree, etc.), en la carpeta <strong>backend</strong> ejecuta:
              </p>
              <code className="block mt-2 bg-stone-100 px-3 py-2 rounded text-left text-sm">npm run db:seed</code>
              <p className="mt-4 text-stone-500 text-xs">Si ya aplicaste filtros, puedes limpiarlos abajo.</p>
              <button
                type="button"
                onClick={() => setFiltros({ busqueda: '', categoria: '', marca: '', peso: '', etapa: '' })}
                className="mt-4 text-brand-600 font-semibold hover:underline"
              >
                Limpiar filtros
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
