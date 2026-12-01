// src/pages/ArticlePage.jsx
// Página que muestra el contenido completo de un artículo
// La URL tiene el "slug" del artículo, ejemplo: /articulo/mi-primer-articulo

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { articulos as articulosApi } from '../services/wordpressApi';
import CommentSection from '../components/CommentSection';
import { SocialShare } from '../components/SharedComponents';
import './ArticlePage.css';

// WordPress a veces devuelve texto como string, a veces como { rendered: "..." }
// Esta función siempre devuelve un string
function obtenerTexto(campo) {
  if (!campo) return '';
  if (typeof campo === 'string') return campo;
  if (campo.rendered !== undefined) return campo.rendered;
  return '';
}

// Versión que además quita las etiquetas HTML
function obtenerTextoLimpio(campo) {
  return obtenerTexto(campo).replace(/<[^>]+>/g, '').trim();
}

// Busca la imagen del artículo en distintos lugares
function obtenerImagen(articulo) {
  if (articulo.imagen_url) return articulo.imagen_url;
  if (articulo.featured_image_url) return articulo.featured_image_url;

  try {
    const medios = articulo._embedded?.['wp:featuredmedia'];
    if (medios && medios.length > 0) {
      return (
        medios[0]?.media_details?.sizes?.large?.source_url ||
        medios[0]?.media_details?.sizes?.full?.source_url  ||
        medios[0]?.source_url ||
        null
      );
    }
  } catch {
    // sin imagen
  }
  return null;
}

// Obtiene las categorías del artículo en un formato consistente
function obtenerCategorias(articulo) {
  // Si ya vienen normalizadas como array de strings
  if (articulo.categorias && articulo.categorias.length > 0) {
    return articulo.categorias.map(c => {
      if (typeof c === 'string') {
        return { name: c, slug: c.toLowerCase().replace(/\s+/g, '-') };
      }
      return c;
    });
  }
  // Si vienen en _embedded de WordPress
  return articulo._embedded?.['wp:term']?.[0] || [];
}

// Convierte la URL de YouTube al formato embed
function obtenerUrlEmbed(url) {
  if (!url) return '';
  if (url.includes('embed')) return url;
  return url
    .replace('watch?v=', 'embed/')
    .replace('youtu.be/', 'youtube.com/embed/');
}

export default function ArticlePage() {
  const { slug } = useParams();

  const [articulo, setArticulo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError]       = useState('');

  // Cargar el artículo cuando cambia el slug en la URL
  useEffect(() => {
    setCargando(true);
    setError('');

    articulosApi.porSlug(slug)
      .then(datos => setArticulo(datos))
      .catch(err  => setError(err.message))
      .finally(()  => setCargando(false));
  }, [slug]);

  // Pantalla de carga
  if (cargando) {
    return (
      <div className="article-page container article-page--loading">
        <div className="article-skeleton" aria-label="Cargando artículo..." />
      </div>
    );
  }

  // Pantalla de error
  if (error) {
    return (
      <div className="article-page container">
        <div className="article-error" role="alert">
          <h2>No encontramos este artículo </h2>
          <p>{error}</p>
          <Link to="/" className="btn-primary">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  if (!articulo) return null;

  // Extraer todos los datos del artículo
  const titulo      = obtenerTextoLimpio(articulo.titulo) || obtenerTextoLimpio(articulo.title);
  const contenido   = obtenerTexto(articulo.contenido)    || obtenerTexto(articulo.content);
  const subtitulo   = obtenerTextoLimpio(articulo.subtitulo);
  const autor       = articulo.autor || articulo._embedded?.author?.[0]?.name || '';
  const fechaRaw    = articulo.fecha || articulo.date || '';
  const imagen      = obtenerImagen(articulo);
  const categorias  = obtenerCategorias(articulo);
  const videoUrl    = obtenerUrlEmbed(articulo.video_url);
  const galeriaUrls = articulo.galeria_urls || [];

  // Formatear la fecha en español
  const fechaFormateada = fechaRaw
    ? new Date(fechaRaw.slice(0, 10) + 'T12:00:00').toLocaleDateString('es', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '';

  return (
    <article className="article-page">

      {/* Imagen de cabecera */}
      {imagen ? (
        <div className="article-hero">
          <img src={imagen} alt={titulo} className="article-hero__img" />
          <div className="article-hero__overlay" />
        </div>
      ) : (
        <div className="article-hero article-hero--placeholder">
          <span>✦</span>
        </div>
      )}

      <div className="article-page__inner container">

        {/* Encabezado del artículo */}
        <header className="article-header">

          {/* Categorías */}
          {categorias.length > 0 && (
            <div className="article-cats">
              {categorias.map((cat, i) => (
                <Link key={i} to={`/buscar?categoria=${cat.slug || ''}`} className="article-cat">
                  {cat.name || cat}
                </Link>
              ))}
            </div>
          )}

          {/* Título */}
          <h1
            className="article-header__titulo"
            dangerouslySetInnerHTML={{ __html: titulo }}
          />

          {/* Subtítulo (si existe) */}
          {subtitulo && (
            <p className="article-header__subtitulo">{subtitulo}</p>
          )}

          {/* Autor y fecha */}
          <div className="article-meta">
            {autor && (
              <span className="article-meta__autor">Por <strong>{autor}</strong></span>
            )}
            {fechaFormateada && (
              <time className="article-meta__fecha" dateTime={fechaRaw}>
                {fechaFormateada}
              </time>
            )}
          </div>
        </header>

        {/* Contenido del artículo (viene como HTML desde WordPress) */}
        <div
          className="article-content"
          dangerouslySetInnerHTML={{ __html: contenido }}
        />

        {/* Video de YouTube (si el artículo tiene uno) */}
        {videoUrl && (
          <div className="article-video">
            <div className="article-video__wrapper">
              <iframe
                src={videoUrl}
                title="Video del artículo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </div>
        )}

        {/* Galería de imágenes (si el artículo tiene varias fotos) */}
        {galeriaUrls.length > 0 && (
          <section className="article-gallery">
            <h2 className="article-gallery__titulo">Galería</h2>
            <div className="article-gallery__grid">
              {galeriaUrls.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Imagen ${i + 1}`}
                  className="article-gallery__img"
                  loading="lazy"
                />
              ))}
            </div>
          </section>
        )}

        {/* Botones para compartir en redes */}
        <div className="article-share">
          <SocialShare titulo={titulo} url={window.location.href} />
        </div>

        {/* Sección de comentarios */}
        <CommentSection articuloId={articulo.id} />

      </div>
    </article>
  );
}
