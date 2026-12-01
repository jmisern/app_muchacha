// src/components/SharedComponents.jsx
// Componentes pequeños que se usan en varias partes de la app:
//   - NewsletterForm: formulario para suscribirse al newsletter
//   - SearchBar: barra de búsqueda
//   - SocialShare: botones para compartir en redes sociales

import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { newsletter } from '../services/wordpressApi';
import './components.css';

// ─── Formulario de suscripción al newsletter ─────────────────────────────────

export function NewsletterForm() {
  const [email, setEmail]   = useState('');
  const [nombre, setNombre] = useState('');
  const [estado, setEstado] = useState('idle'); // idle | cargando | exito | error
  const [mensaje, setMensaje] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setEstado('cargando');

    try {
      const respuesta = await newsletter.suscribir(email, nombre);
      setEstado('exito');
      setMensaje(respuesta.mensaje || '¡Suscripción enviada! Revisa tu correo.');
      setEmail('');
      setNombre('');
    } catch (err) {
      setEstado('error');
      setMensaje(err.message || 'Ocurrió un error. Intenta de nuevo.');
    }
  }

  return (
    <div className="newsletter-form">
      <div className="newsletter-form__deco">💜</div>
      <h3 className="newsletter-form__titulo">¡Suscríbete al newsletter!</h3>
      <p className="newsletter-form__desc">Recibe lo mejor de Muchacha cada mes, directo en tu correo.</p>

      {estado === 'exito' ? (
        <div className="newsletter-form__success" role="status">
          ✅ {mensaje}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="newsletter-form__form">
          <input
            type="text"
            placeholder="Tu nombre (opcional)"
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            className="newsletter-form__input"
          />
          <input
            type="email"
            placeholder="tu@correo.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="newsletter-form__input"
            required
          />
          {estado === 'error' && (
            <p className="newsletter-form__error" role="alert">{mensaje}</p>
          )}
          <button type="submit" className="newsletter-form__btn" disabled={estado === 'cargando'}>
            {estado === 'cargando' ? 'Suscribiendo…' : 'Suscribirme ✨'}
          </button>
          <p className="newsletter-form__privacidad">Sin spam. Puedes cancelar cuando quieras.</p>
        </form>
      )}
    </div>
  );
}

// ─── Barra de búsqueda ────────────────────────────────────────────────────────

export function SearchBar({ compact = false }) {
  const [busqueda, setBusqueda] = useState('');
  const navigate                = useNavigate();
  const inputRef                = useRef(null);

  function handleSubmit(e) {
    e.preventDefault();
    const texto = busqueda.trim();

    if (!texto) {
      inputRef.current?.focus();
      return;
    }

    // Redirigir a la página de búsqueda con el texto como parámetro
    navigate(`/buscar?q=${encodeURIComponent(texto)}`);
  }

  return (
    <form
      className={`search-bar ${compact ? 'search-bar--compact' : ''}`}
      onSubmit={handleSubmit}
      role="search"
    >
      <label htmlFor="campo-busqueda" className="sr-only">Buscar artículos</label>
      <input
        id="campo-busqueda"
        ref={inputRef}
        type="search"
        className="search-bar__input"
        value={busqueda}
        onChange={e => setBusqueda(e.target.value)}
        placeholder="Buscar artículos, temas, autoras…"
      />
      <button type="submit" className="search-bar__btn" aria-label="Buscar">
        🔍
      </button>
    </form>
  );
}

// ─── Botones para compartir en redes sociales ────────────────────────────────

// Lista de redes sociales con sus colores y URLs para compartir
const REDES_SOCIALES = [
  {
    id:    'facebook',
    label: 'Facebook',
    icono: 'f',
    color: '#1877F2',
    urlCompartir: (url, titulo) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(titulo)}`,
  },
  {
    id:    'x',
    label: 'X (Twitter)',
    icono: '𝕏',
    color: '#000',
    urlCompartir: (url, titulo) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(titulo)}`,
  },
  {
    id:    'telegram',
    label: 'Telegram',
    icono: '✈',
    color: '#26A5E4',
    urlCompartir: (url, titulo) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(titulo)}`,
  },
  {
    id:         'instagram',
    label:      'Instagram',
    icono:      '◎',
    color:      '#E1306C',
    solosCopiar: true, // Instagram no tiene URL para compartir, copiamos el link
  },
];

export function SocialShare({ titulo, url }) {
  const [copiado, setCopiado] = useState(false);
  const urlCompartir = url || window.location.href;

  function copiarEnlace() {
    navigator.clipboard.writeText(urlCompartir).then(() => {
      setCopiado(true);
      // Después de 2 segundos volvemos al ícono normal
      setTimeout(() => setCopiado(false), 2000);
    });
  }

  function compartirEn(red) {
    // Instagram no tiene URL de compartir, copiamos el link
    if (red.solosCopiar) {
      copiarEnlace();
      return;
    }
    // Abrimos una ventana pequeña para compartir
    window.open(red.urlCompartir(urlCompartir, titulo), '_blank', 'width=600,height=400');
  }

  return (
    <div className="social-share">
      <span className="social-share__label">Compartir:</span>
      <div className="social-share__btns">
        {REDES_SOCIALES.map(red => (
          <button
            key={red.id}
            className="social-share__btn"
            style={{ '--red-color': red.color }}
            onClick={() => compartirEn(red)}
            title={red.solosCopiar ? 'Copiar enlace (para Instagram)' : `Compartir en ${red.label}`}
            aria-label={`Compartir en ${red.label}`}
          >
            {red.icono}
          </button>
        ))}

        {/* Botón para copiar el enlace */}
        <button
          className="social-share__btn social-share__btn--copy"
          onClick={copiarEnlace}
          title="Copiar enlace"
          aria-label="Copiar enlace"
        >
          {copiado ? '✓' : '🔗'}
        </button>
      </div>
    </div>
  );
}
