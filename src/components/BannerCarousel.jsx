// src/components/BannerCarousel.jsx
// Carrusel de banners para la página principal
// Los banners se cargan desde WordPress y rotan cada 5 segundos

import { useState, useEffect } from 'react';
import { banners as bannersApi } from '../services/wordpressApi';
import './BannerCarousel.css';

export default function BannerCarousel() {
  const [listaBanners, setListaBanners] = useState([]);
  const [indiceActual, setIndiceActual] = useState(0);
  const [pausado, setPausado]           = useState(false);
  const [cargando, setCargando]         = useState(true);

  // Cargar banners al montar el componente
  useEffect(() => {
    bannersApi.listar()
      .then(datos => setListaBanners(datos))
      .catch(err => console.error('Error cargando banners:', err))
      .finally(() => setCargando(false));
  }, []);

  // Rotación automática cada 5 segundos (si no está pausado)
  useEffect(() => {
    if (pausado || listaBanners.length < 2) return;

    const intervalo = setInterval(() => {
      setIndiceActual(actual => (actual + 1) % listaBanners.length);
    }, 5000);

    return () => clearInterval(intervalo);
  }, [pausado, listaBanners.length]);

  function irAnterior() {
    setIndiceActual(actual => (actual - 1 + listaBanners.length) % listaBanners.length);
  }

  function irSiguiente() {
    setIndiceActual(actual => (actual + 1) % listaBanners.length);
  }

  // Mientras carga mostramos un placeholder
  if (cargando) return <div className="banner-skeleton" aria-label="Cargando carrusel..." />;

  // Si no hay banners, no mostramos nada
  if (listaBanners.length === 0) return null;

  return (
    <section
      className="banner-carousel"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      aria-label="Carrusel de banners"
    >
      {/* Slides */}
      <div className="banner-track">
        {listaBanners.map((banner, i) => (
          <div
            key={banner.id}
            className={`banner-slide ${i === indiceActual ? 'active' : ''}`}
            aria-hidden={i !== indiceActual}
          >
            {/* Imagen del banner */}
            {banner.imagen_url && (
              <img
                src={banner.imagen_url}
                alt={banner.title?.rendered || 'Banner'}
                className="banner-img"
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            )}

            <div className="banner-overlay" />

            {/* Título y enlace del banner */}
            {(banner.title?.rendered || banner.banner_url) && (
              <div className="banner-content">
                {banner.title?.rendered && (
                  <h2 className="banner-titulo">{banner.title.rendered}</h2>
                )}
                {banner.banner_url && (
                  <a href={banner.banner_url} className="banner-cta">
                    Ver más
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Botones y puntos de navegación (solo si hay más de 1 banner) */}
      {listaBanners.length > 1 && (
        <>
          <button className="banner-btn banner-btn--prev" onClick={irAnterior} aria-label="Banner anterior">
            ‹
          </button>
          <button className="banner-btn banner-btn--next" onClick={irSiguiente} aria-label="Banner siguiente">
            ›
          </button>

          {/* Puntos indicadores */}
          <div className="banner-dots">
            {listaBanners.map((_, i) => (
              <button
                key={i}
                className={`banner-dot ${i === indiceActual ? 'active' : ''}`}
                onClick={() => setIndiceActual(i)}
                aria-label={`Ir al banner ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
