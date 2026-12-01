// src/components/ArticleCard.jsx
// Tarjeta que muestra el resumen de un artículo
// Se usa en la página de inicio y en los resultados de búsqueda

import { Link } from 'react-router-dom';
import './ArticleCard.css';

// WordPress a veces devuelve el texto como string y a veces como objeto { rendered: "..." }
// Esta función siempre devuelve un string limpio
function obtenerTexto(campo) {
  if (!campo) return '';
  if (typeof campo === 'string') return campo;
  if (campo.rendered) return campo.rendered.replace(/<[^>]+>/g, '').trim();
  return '';
}

// Busca la URL de la imagen en los distintos lugares donde WordPress la puede poner
function obtenerImagen(articulo) {
  if (articulo.imagen_url) return articulo.imagen_url;
  if (articulo.featured_image_url) return articulo.featured_image_url;
  return articulo._embedded?.['wp:featuredmedia']?.[0]?.source_url || null;
}

// Formatea la fecha en español, ejemplo: "5 de abril de 2025"
function formatearFecha(fecha) {
  if (!fecha) return '';
  return new Date(fecha + 'T12:00:00').toLocaleDateString('es', {
    day:   'numeric',
    month: 'long',
    year:  'numeric',
  });
}

export default function ArticleCard({ articulo, destacado = false }) {
  if (!articulo) return null;

  const titulo     = obtenerTexto(articulo.titulo) || obtenerTexto(articulo.title);
  const subtitulo  = obtenerTexto(articulo.subtitulo);
  const extracto   = obtenerTexto(articulo.extracto) || obtenerTexto(articulo.excerpt);
  const autor      = articulo.autor || articulo._embedded?.author?.[0]?.name || '';
  const fecha      = articulo.fecha || (articulo.date || '').slice(0, 10);
  const imagen     = obtenerImagen(articulo);
  const categorias = articulo.categorias || articulo._embedded?.['wp:term']?.[0]?.map(c => c.name) || [];

  // Limitar el extracto a 150 caracteres
  const extractoCorto = extracto.length > 150 ? extracto.slice(0, 150) + '…' : extracto;

  return (
    <article className={`article-card ${destacado ? 'article-card--destacado' : ''}`}>

      {/* Imagen del artículo */}
      <Link to={`/articulo/${articulo.slug}`} tabIndex="-1" aria-hidden="true">
        <div className="article-card__img-wrapper">
          {imagen ? (
            <img src={imagen} alt={titulo} className="article-card__img" loading="lazy" />
          ) : (
            <div className="article-card__img-placeholder">
              <span>✦</span>
            </div>
          )}
        </div>
      </Link>

      {/* Contenido de la tarjeta */}
      <div className="article-card__body">

        {/* Categorías */}
        {categorias.length > 0 && (
          <div className="article-card__cats">
            {categorias.slice(0, 2).map((cat, i) => (
              <span key={i} className="article-card__cat">{cat}</span>
            ))}
          </div>
        )}

        {/* Título */}
        <h2 className="article-card__titulo">
          <Link to={`/articulo/${articulo.slug}`}>
            {titulo || <em style={{ color: '#bbb' }}>Sin título</em>}
          </Link>
        </h2>

        {/* Subtítulo (solo si existe) */}
        {subtitulo && <p className="article-card__subtitulo">{subtitulo}</p>}

        {/* Extracto (solo en tarjetas normales, no destacadas) */}
        {!destacado && extractoCorto && (
          <p className="article-card__extracto">{extractoCorto}</p>
        )}

        {/* Autor y fecha */}
        <footer className="article-card__footer">
          {autor && <span className="article-card__autor">Por {autor}</span>}
          {fecha && <time className="article-card__fecha" dateTime={fecha}>{formatearFecha(fecha)}</time>}
        </footer>

      </div>
    </article>
  );
}
