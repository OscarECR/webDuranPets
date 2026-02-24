import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { imagenProducto, imagenAlimento, IMAGEN_FUNDA_FALLBACK, BANNER_SRC } from '../lib/imagenes';

export default function Inicio() {
  const [destacados, setDestacados] = useState([]);

  useEffect(() => {
    api.get('/productos?activo=true').then((res) => setDestacados(res.data.slice(0, 8)));
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Banner hero: imagen Pets de fondo + texto */}
      <section className="relative min-h-[70vh] flex flex-col items-center justify-center overflow-hidden bg-stone-900">
        <img
          src={BANNER_SRC}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-50"
          onError={(e) => { e.target.onerror = null; e.target.src = imagenAlimento(1); }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-stone-900/85 via-stone-900/75 to-stone-900/90" />
        <div className="relative z-10 flex flex-col items-center text-center px-4 py-20">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white tracking-tight drop-shadow-lg animate-fade-in-up">
            DURAN PETS
          </h1>
          <p className="mt-5 text-lg sm:text-xl text-stone-200 max-w-xl animate-fade-in-up">
            Alimento balanceado para tu mascota. Purina, Dog Chow, Pedigree, Nutra Pro y más en Durán.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4 animate-fade-in-up">
            <Link
              to="/catalogo"
              className="inline-flex items-center justify-center rounded-xl px-8 py-4 font-semibold text-white bg-brand-500 shadow-lg hover:bg-brand-400 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
            >
              Ver catálogo
            </Link>
            <Link
              to="/registro"
              className="inline-flex items-center justify-center rounded-xl px-8 py-4 font-semibold bg-transparent border-2 border-white text-white hover:bg-white hover:text-stone-900 transition-all duration-200"
            >
              Crear cuenta
            </Link>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="container mx-auto px-4 lg:px-6 py-section lg:py-section-lg max-w-6xl">
        <p className="text-brand-600 font-semibold text-center uppercase tracking-wider text-sm mb-3">Por qué Durán Pets</p>
        <h2 className="font-display text-3xl lg:text-4xl font-bold text-stone-800 text-center mb-14 lg:mb-16">
          ¿Por qué elegirnos?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
          {[
            { icon: '🐕', title: 'Alimento balanceado', desc: 'Para perros y gatos de todas las etapas: cachorro, adulto y senior.' },
            { icon: '📍', title: 'En Durán', desc: 'Atendemos con gusto en nuestra tienda. Envíos y retiros disponibles.' },
            { icon: '✨', title: 'Calidad garantizada', desc: 'Marcas reconocidas y precios justos. Tu mascota bien alimentada.' },
          ].map((item, i) => (
            <div key={item.title} className={`group relative bg-white rounded-3xl p-8 lg:p-10 text-center shadow-card border border-stone-100 hover:shadow-card-hover hover:border-brand-100 hover:-translate-y-1 transition-all duration-300 animate-fade-in-up stagger-${i + 1}`}>
              <span className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-50 text-3xl mb-6 group-hover:bg-brand-100 transition-colors" aria-hidden>{item.icon}</span>
              <h3 className="font-display font-semibold text-xl text-stone-800">{item.title}</h3>
              <p className="mt-4 text-stone-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Productos destacados */}
      {destacados.length > 0 && (
        <section className="bg-stone-50/80 py-section lg:py-section-lg">
          <div className="container mx-auto px-4 lg:px-6 max-w-6xl">
            <p className="text-brand-600 font-semibold text-center uppercase tracking-wider text-sm mb-3">Lo más vendido</p>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-stone-800 text-center mb-4">
              Productos destacados
            </h2>
            <p className="text-stone-600 text-center mb-14 max-w-xl mx-auto">
              Fundas de alimento de calidad. Purina, Dog Chow, Pedigree, Nutra Pro y más.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {destacados.map((p, i) => (
                <Link key={p.id} to={`/producto/${p.id}`} className={`group block animate-fade-in-up stagger-${Math.min(i + 1, 5)}`}>
                  <div className="bg-white rounded-3xl overflow-hidden border border-stone-100 shadow-card hover:shadow-card-hover hover:border-brand-100 hover:-translate-y-1 transition-all duration-300">
                    <div className="aspect-square overflow-hidden bg-stone-50">
                      <img
                        src={imagenProducto(p, i)}
                        alt={p.nombre}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { e.target.src = IMAGEN_FUNDA_FALLBACK; e.target.onerror = null; }}
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-stone-800 group-hover:text-brand-600 transition-colors line-clamp-2 text-sm sm:text-base">
                        {p.nombre}
                      </h3>
                      <p className="text-brand-600 font-bold mt-2 text-lg">${Number(p.precioVenta).toFixed(2)}</p>
                      <span className="inline-block mt-3 text-sm font-medium text-brand-600 group-hover:underline">Ver producto →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="text-center mt-14">
              <Link to="/catalogo" className="btn-primary px-8 py-4 text-base">Ver todo el catálogo</Link>
            </div>
          </div>
        </section>
      )}

      {/* Banner central: funda + refinado de color y texto */}
      <section className="relative py-section lg:py-section-lg overflow-hidden">
        <img src={imagenAlimento(3)} alt="" className="absolute inset-0 w-full h-full object-cover scale-105" onError={(e) => { e.target.style.display = 'none'; }} />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900/40 via-stone-900/80 to-stone-900/90" />
        <div className="container mx-auto px-4 lg:px-6 relative z-10 max-w-4xl text-center">
          <p className="text-brand-200 font-semibold uppercase tracking-wider text-sm mb-4">Para cada etapa</p>
          <h2 className="font-display text-3xl lg:text-4xl xl:text-5xl font-bold text-white drop-shadow-md">Nutrición de calidad para cada etapa</h2>
          <p className="mt-5 text-lg text-stone-200 max-w-2xl mx-auto leading-relaxed">Cachorro, adulto o senior. Tenemos el alimento ideal para tu mascota.</p>
          <Link to="/catalogo" className="btn-primary bg-white text-brand-700 hover:bg-stone-100 mt-10 inline-flex px-8 py-4 text-base shadow-xl">Explorar catálogo</Link>
        </div>
      </section>

      {/* CTA final */}
      <section className="container mx-auto px-4 lg:px-6 py-section lg:py-section-lg max-w-6xl">
        <div className="relative bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 text-white p-12 lg:p-16 text-center max-w-4xl mx-auto rounded-[2rem] shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.15)_0%,_transparent_50%)]" />
          <div className="relative z-10">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold">¿Listo para cuidar a tu mascota?</h2>
            <p className="mt-5 text-white/95 text-lg max-w-xl mx-auto">Regístrate y compra con confianza. Envíos y retiros en Durán.</p>
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              <Link to="/catalogo" className="btn-primary bg-white text-brand-600 hover:bg-stone-50 text-base px-8 py-4 shadow-lg">Comprar ahora</Link>
              <Link to="/registro" className="inline-flex items-center justify-center rounded-xl px-8 py-4 font-semibold border-2 border-white text-white hover:bg-white hover:text-stone-900 transition-all duration-200">Crear cuenta gratis</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
