import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function RecuperarPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/recuperar-password', { email });
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md animate-fade-in">
        <div className="card p-8 text-center">
          <span className="text-5xl block mb-4" aria-hidden>✉️</span>
          <p className="text-stone-700 mb-6">
            Si el correo existe en nuestro sistema, recibirás instrucciones para recuperar tu contraseña.
            <span className="block mt-2 text-sm text-stone-500">(Simulado: en producción se enviaría un enlace por email.)</span>
          </p>
          <Link to="/login-cliente" className="btn-primary inline-flex">
            Volver al login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-md animate-fade-in">
      <div className="card p-8 shadow-card-hover">
        <h1 className="font-display text-2xl font-bold text-center text-stone-800 mb-2">Recuperar contraseña</h1>
        <p className="text-center text-stone-500 text-sm mb-6">Te enviaremos instrucciones a tu correo</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Correo</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" required />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            {loading ? 'Enviando...' : 'Enviar instrucciones'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          <Link to="/login-cliente" className="font-semibold text-brand-600 hover:text-brand-700">Volver al login</Link>
        </p>
      </div>
    </div>
  );
}
