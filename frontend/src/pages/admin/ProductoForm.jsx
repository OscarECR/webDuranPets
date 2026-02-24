import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';

export default function ProductoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [form, setForm] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    precioVenta: '',
    precioCosto: '',
    stock: 0,
    stockMinimo: 5,
    unidad: 'unidad',
    peso: '',
    etapa: '',
    categoriaId: '',
    marcaId: '',
    activo: true,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/categorias'), api.get('/marcas')]).then(([cRes, mRes]) => {
      setCategorias(cRes.data);
      setMarcas(mRes.data);
      if (!form.categoriaId && cRes.data[0]) setForm((f) => ({ ...f, categoriaId: cRes.data[0].id }));
      if (!form.marcaId && mRes.data[0]) setForm((f) => ({ ...f, marcaId: mRes.data[0].id }));
    });
  }, []);

  useEffect(() => {
    if (!id) return;
    api.get(`/productos/${id}`).then((res) => {
      const p = res.data;
      setForm({
        codigo: p.codigo,
        nombre: p.nombre,
        descripcion: p.descripcion || '',
        precioVenta: String(p.precioVenta),
        precioCosto: p.precioCosto ? String(p.precioCosto) : '',
        stock: p.stock,
        stockMinimo: p.stockMinimo,
        unidad: p.unidad,
        peso: p.peso || '',
        etapa: p.etapa || '',
        categoriaId: p.categoriaId,
        marcaId: p.marcaId,
        activo: p.activo,
      });
    });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        precioVenta: parseFloat(form.precioVenta),
        precioCosto: form.precioCosto ? parseFloat(form.precioCosto) : null,
      };
      if (isEdit) {
        await api.patch(`/productos/${id}`, payload);
      } else {
        await api.post('/productos', payload);
      }
      navigate('/admin/productos');
    } finally {
      setLoading(false);
    }
  };

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Editar producto' : 'Nuevo producto'}</h1>
      <form onSubmit={handleSubmit} className="space-y-4 bg-white rounded-xl shadow p-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Código *</label>
            <input
              value={form.codigo}
              onChange={(e) => update('codigo', e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Nombre *</label>
            <input
              value={form.nombre}
              onChange={(e) => update('nombre', e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Descripción</label>
          <textarea
            value={form.descripcion}
            onChange={(e) => update('descripcion', e.target.value)}
            className="w-full border border-stone-300 rounded px-3 py-2"
            rows={2}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Precio venta *</label>
            <input
              type="number"
              step="0.01"
              value={form.precioVenta}
              onChange={(e) => update('precioVenta', e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Precio costo</label>
            <input
              type="number"
              step="0.01"
              value={form.precioCosto}
              onChange={(e) => update('precioCosto', e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Stock</label>
            <input
              type="number"
              min={0}
              value={form.stock}
              onChange={(e) => update('stock', parseInt(e.target.value, 10) || 0)}
              className="w-full border border-stone-300 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Stock mínimo</label>
            <input
              type="number"
              min={0}
              value={form.stockMinimo}
              onChange={(e) => update('stockMinimo', parseInt(e.target.value, 10) || 0)}
              className="w-full border border-stone-300 rounded px-3 py-2"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Categoría *</label>
            <select
              value={form.categoriaId}
              onChange={(e) => update('categoriaId', e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2"
              required
            >
              <option value="">Seleccionar</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Marca *</label>
            <select
              value={form.marcaId}
              onChange={(e) => update('marcaId', e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2"
              required
            >
              <option value="">Seleccionar</option>
              {marcas.map((m) => (
                <option key={m.id} value={m.id}>{m.nombre}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Unidad</label>
            <input
              value={form.unidad}
              onChange={(e) => update('unidad', e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Peso (ej. 1kg, 15kg)</label>
            <input
              value={form.peso}
              onChange={(e) => update('peso', e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Etapa</label>
          <select
            value={form.etapa}
            onChange={(e) => update('etapa', e.target.value)}
            className="w-full border border-stone-300 rounded px-3 py-2"
          >
            <option value="">—</option>
            <option value="cachorro">Cachorro</option>
            <option value="adulto">Adulto</option>
            <option value="senior">Senior</option>
          </select>
        </div>
        {isEdit && (
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.activo}
                onChange={(e) => update('activo', e.target.checked)}
              />
              Activo
            </label>
          </div>
        )}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="bg-brand-600 text-white px-6 py-2 rounded font-medium hover:bg-brand-700 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
          <Link to="/admin/productos" className="bg-stone-200 text-stone-800 px-6 py-2 rounded font-medium hover:bg-stone-300">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
