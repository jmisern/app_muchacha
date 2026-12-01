// src/pages/GalleryPage.jsx
// Galería de fotos y videos tipo Pinterest
// Las imágenes vienen de WordPress y se muestran en un mosaico
// Al hacer clic se abre un lightbox (ventana ampliada)

import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { galeriaApi } from '../services/galeriaApi';
import './GalleryPage.css';

// ─── Componente Lightbox ──────────────────────────────────────────────────────
// Ventana que se abre cuando se hace clic en una imagen o video

function Lightbox({ item, onCerrar, onAnterior, onSiguiente, hayAnterior, haySiguiente }) {

  // Cerrar con Escape y navegar con las teclas de flecha
  useEffect(() => {
    function manejarTeclado(e) {
      if (e.key === 'Escape')      onCerrar();
      if (e.key === 'ArrowLeft'  && hayAnterior) onAnterior();
      if (e.key === 'ArrowRight' && haySiguiente) onSiguiente();
    }
    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [onCerrar, onAnterior, onSiguiente, hayAnterior, haySiguiente]);

  if (!item) return null;

  const esVideo   = item.tipo === 'video';
  const esYoutube = item.tipo === 'youtube';

  return (
    // Fondo oscuro: hacer clic fuera cierra el lightbox
    <div
      className="lightbox"
      onClick={e => e.target === e.currentTarget && onCerrar()}
      role="dialog"
      aria-modal="true"
    >
      <div className="lightbox__inner">

        {/* Botón para cerrar */}
        <button className="lightbox__close" onClick={onCerrar} aria-label="Cerrar">
          ✕
        </button>

        {/* Contenido: imagen, video o YouTube según el tipo */}
        <div className="lightbox__media">
          {esYoutube ? (
            <iframe
              src={`https://www.youtube.com/embed/${item.youtube_id}?autoplay=1`}
              title={item.titulo_articulo}
              allow="autoplay; fullscreen"
              allowFullScreen
              className="lightbox__iframe"
            />
          ) : esVideo ? (
            <video
              src={item.url}
              controls
              autoPlay
              className="lightbox__video"
            />
          ) : (
            <img
              src={item.url}
              alt={item.titulo_articulo || item.titulo}
              className="lightbox__img"
            />
          )}
        </div>

        {/* Información del artículo relacionado */}
        <div className="lightbox__info">
          {item.titulo_articulo && (
            <p className="lightbox__articulo-titulo">{item.titulo_articulo}</p>
          )}
          {item.slug_articulo && (
            <Link
              to={`/articulo/${item.slug_articulo}`}
              className="lightbox__link"
              onClick={onCerrar}
            >
              Ver artículo →
            </Link>
          )}
        </div>

        {/* Botones de navegación */}
        {hayAnterior && (
          <button className="lightbox__nav lightbox__nav--prev" onClick={onAnterior} aria-label="Anterior">
            ‹
          </button>
        )}
        {haySiguiente && (
          <button className="lightbox__nav lightbox__nav--next" onClick={onSiguiente} aria-label="Siguiente">
            ›
          </button>
        )}

      </div>
    </div>
  );
}

// ─── Tarjeta de la galería ────────────────────────────────────────────────────

function TarjetaGaleria({ item, alHacerClic }) {
  const [imagenCargada, setImagenCargada] = useState(false);
  const esVideo = item.tipo === 'video' || item.tipo === 'youtube';

  return (
    <div
      className={`gallery-card ${imagenCargada ? 'gallery-card--loaded' : ''}`}
      onClick={() => alHacerClic(item)}
      role="button"
      tabIndex={0}
      aria-label={`Ver ${esVideo ? 'video' : 'imagen'}: ${item.titulo_articulo || item.titulo}`}
      onKeyDown={e => e.key === 'Enter' && alHacerClic(item)}
    >
      {/* Imagen o placeholder */}
      <div className="gallery-card__img-wrap">
        {item.thumbnail ? (
          <img
            src={item.thumbnail}
            alt={item.titulo_articulo || item.titulo}
            className="gallery-card__img"
            loading="lazy"
            onLoad={() => setImagenCargada(true)}
          />
        ) : (
          <div className="gallery-card__placeholder">
            {esVideo ? '▶' : '✦'}
          </div>
        )}

        {/* Overlay al pasar el ratón */}
        <div className="gallery-card__overlay">
          <span className="gallery-card__zoom">
            {esVideo ? '▶' : '🔍'}
          </span>
        </div>

        {/* Etiqueta "video" */}
        {esVideo && <span className="gallery-card__badge">▶</span>}
      </div>

      {/* Título del artículo relacionado */}
      {item.titulo_articulo && (
        <p className="gallery-card__titulo">{item.titulo_articulo}</p>
      )}
    </div>
  );
}

// ─── Página principal de la galería ──────────────────────────────────────────

export default function GalleryPage() {
  const [imagenes, setImagenes]     = useState([]);
  const [totalImagenes, setTotalImagenes] = useState(0);
  const [paginaActual, setPaginaActual]   = useState(1);
  const [totalPaginas, setTotalPaginas]   = useState(1);
  const [cargando, setCargando]           = useState(true);
  const [cargandoMas, setCargandoMas]     = useState(false);
  const [error, setError]                 = useState('');
  const [filtro, setFiltro]               = useState('todo'); // todo | imagen | video
  const [lightboxIndice, setLightboxIndice] = useState(null); // null = cerrado

  // Referencia al elemento "centinela" para el scroll infinito
  const centinelaRef = useRef(null);

  // Carga inicial o cuando cambia el filtro
  useEffect(() => {
    setCargando(true);
    setImagenes([]);
    setPaginaActual(1);
    setError('');

    galeriaApi.listar({ pagina: 1, cantidad: 20, tipo: filtro })
      .then(datos => {
        setImagenes(datos.items || []);
        setTotalImagenes(datos.total || 0);
        setTotalPaginas(datos.paginas || 1);
      })
      .catch(err => setError(err.message))
      .finally(() => setCargando(false));
  }, [filtro]);

  // Cargar más imágenes cuando el usuario llega al final de la página
  async function cargarMasImagenes() {
    if (cargandoMas || paginaActual >= totalPaginas) return;

    setCargandoMas(true);
    const siguientePagina = paginaActual + 1;

    try {
      const datos = await galeriaApi.listar({ pagina: siguientePagina, cantidad: 20, tipo: filtro });
      setImagenes(anteriores => [...anteriores, ...(datos.items || [])]);
      setPaginaActual(siguientePagina);
    } catch (err) {
      console.error('Error cargando más imágenes:', err);
    } finally {
      setCargandoMas(false);
    }
  }

  // Activar scroll infinito con IntersectionObserver
  useEffect(() => {
    if (!centinelaRef.current) return;

    const observador = new IntersectionObserver(
      entradas => {
        // Cuando el centinela es visible, cargar más imágenes
        if (entradas[0].isIntersecting) cargarMasImagenes();
      },
      { threshold: 0.1 }
    );

    observador.observe(centinelaRef.current);
    return () => observador.disconnect();
  }, [cargandoMas, paginaActual, totalPaginas, filtro]);

  // Abrir lightbox
  function abrirLightbox(item) {
    const indice = imagenes.indexOf(item);
    setLightboxIndice(indice);
  }

  // Bloquear el scroll de la página cuando el lightbox está abierto
  useEffect(() => {
    document.body.style.overflow = lightboxIndice !== null ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [lightboxIndice]);

  return (
    <div className="gallery-page">

      {/* Encabezado */}
      <header className="gallery-header container">
        <div className="gallery-header__text">
          <h1 className="gallery-header__titulo">Galería</h1>
          <p className="gallery-header__desc">
            Fotos y videos de Revista Muchacha
            {totalImagenes > 0 && (
              <span className="gallery-header__total"> · {totalImagenes} elementos</span>
            )}
          </p>
        </div>

        {/* Botones de filtro */}
        <div className="gallery-filters" role="group" aria-label="Filtrar galería">
          {[
            { valor: 'todo',   etiqueta: 'Todo'      },
            { valor: 'imagen', etiqueta: '🖼 Fotos'  },
            { valor: 'video',  etiqueta: '▶ Videos'  },
          ].map(boton => (
            <button
              key={boton.valor}
              className={`gallery-filter-btn ${filtro === boton.valor ? 'active' : ''}`}
              onClick={() => setFiltro(boton.valor)}
              aria-pressed={filtro === boton.valor}
            >
              {boton.etiqueta}
            </button>
          ))}
        </div>
      </header>

      {/* Mensaje de error */}
      {error && (
        <div className="gallery-error container" role="alert">
          <p>⚠️ {error}</p>
          <button className="btn-primary" onClick={() => setFiltro(filtro)}>
            Reintentar
          </button>
        </div>
      )}

      {/* Mosaico de imágenes */}
      {cargando ? (
        // Esqueletos mientras carga
        <div className="gallery-grid container">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="gallery-skeleton"
              style={{ '--h': `${180 + (i % 4) * 60}px` }}
            />
          ))}
        </div>

      ) : imagenes.length === 0 ? (
        // Galería vacía
        <div className="gallery-empty container">
          <p>Aún no hay imágenes o videos en la galería. 🌸</p>
          <p>Sube imágenes a los artículos o a la biblioteca de medios de WordPress.</p>
        </div>

      ) : (
        // Grid tipo Pinterest
        <div className="gallery-grid container">
          {imagenes.map((item, indice) => (
            <TarjetaGaleria
              key={item.id || indice}
              item={item}
              alHacerClic={abrirLightbox}
            />
          ))}
        </div>
      )}

      {/* Centinela para el scroll infinito */}
      {!cargando && paginaActual < totalPaginas && (
        <div ref={centinelaRef} className="gallery-loader">
          {cargandoMas && <span className="gallery-loader__spinner" />}
        </div>
      )}

      {/* Lightbox */}
      {lightboxIndice !== null && (
        <Lightbox
          item={imagenes[lightboxIndice]}
          onCerrar={() => setLightboxIndice(null)}
          onAnterior={() => setLightboxIndice(i => Math.max(0, i - 1))}
          onSiguiente={() => setLightboxIndice(i => Math.min(imagenes.length - 1, i + 1))}
          hayAnterior={lightboxIndice > 0}
          haySiguiente={lightboxIndice < imagenes.length - 1}
        />
      )}

    </div>
  );
}
