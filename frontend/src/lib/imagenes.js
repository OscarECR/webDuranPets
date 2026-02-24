// Solo imágenes locales de la carpeta public/imagenes (tus fundas + logo)

const BASE = '/imagenes';

/** Nombre de archivo (sin extensión) → extensión real en tu carpeta */
const EXTENSION_POR_NOMBRE = {
  'LOGO': 'png',
  'Pets': 'jpg', // Banner del hero (si es .png, cambiar a 'png')
  'Dog Chow Adulto 1kg': 'jpg',
  'Dog Chow Adulto 3kg': 'avif',
  'Purina Cachorro 1kg': 'jpg',
  'Pedigree Adulto 15kg': 'jpg',
  'Purina Adulto 3kg': 'jpg',
  'Nutra Pro Adulto 4kg': 'jpg',
  'Avant Adulto 3kg': 'jpg',
  'Procat Gato Adulto 1kg': 'jpg',
};

/** Producto codigo → nombre de imagen (sin extensión) */
const CODIGO_A_IMAGEN = {
  'DOG-1KG': 'Dog Chow Adulto 1kg',
  'DOG-3KG': 'Dog Chow Adulto 3kg',
  'DOG-8KG': 'Dog Chow Adulto 3kg',
  'PUR-CACHORRO': 'Purina Cachorro 1kg',
  'PUR-ADULT-3': 'Purina Adulto 3kg',
  'PED-15KG': 'Pedigree Adulto 15kg',
  'PED-8KG': 'Pedigree Adulto 15kg',
  'PED-CACH-1': 'Purina Cachorro 1kg',
  'NPRO-ADULT-4': 'Nutra Pro Adulto 4kg',
  'NPRO-CACH-2': 'Nutra Pro Adulto 4kg',
  'AVANT-ADULT-3': 'Avant Adulto 3kg',
  'PPLAN-ADULT-3': 'Purina Adulto 3kg',
  'PPLAN-CACH-1': 'Purina Cachorro 1kg',
  'PROCAT-1': 'Procat Gato Adulto 1kg',
  'PROCAT-3': 'Procat Gato Adulto 1kg',
};

const FALLBACK_LOCAL = 'Dog Chow Adulto 1kg';

function urlImagenLocal(nombreSinExtension) {
  const ext = EXTENSION_POR_NOMBRE[nombreSinExtension] || 'jpg';
  return `${BASE}/${encodeURIComponent(nombreSinExtension)}.${ext}`;
}

export const LOGO_SRC = urlImagenLocal('LOGO');
export const LOGO_ALT = 'Durán Pets';

/** Imagen de fondo del banner/hero (p. ej. Pets.jpg en public/imagenes) */
export const BANNER_SRC = urlImagenLocal('Pets');

/** Devuelve la URL de la imagen del producto (solo tus imágenes locales) */
export function imagenProducto(producto, indice = 0) {
  if (producto?.imagen) return producto.imagen;
  const nombre = producto?.codigo ? (CODIGO_A_IMAGEN[producto.codigo] || FALLBACK_LOCAL) : FALLBACK_LOCAL;
  return urlImagenLocal(nombre);
}

/** Para hero/banner: 1–8 son las fundas en orden */
const FUNDAS_ORDEN = [
  'Dog Chow Adulto 1kg',
  'Dog Chow Adulto 3kg',
  'Purina Cachorro 1kg',
  'Pedigree Adulto 15kg',
  'Purina Adulto 3kg',
  'Nutra Pro Adulto 4kg',
  'Avant Adulto 3kg',
  'Procat Gato Adulto 1kg',
];

export function imagenAlimento(numero) {
  const n = Math.max(0, Math.min(FUNDAS_ORDEN.length - 1, Math.floor(numero) - 1));
  return urlImagenLocal(FUNDAS_ORDEN[n]);
}

export const IMAGEN_FUNDA_FALLBACK = urlImagenLocal(FALLBACK_LOCAL);
