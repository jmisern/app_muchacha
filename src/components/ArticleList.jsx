// src/components/ArticleList.jsx
// Muestra una lista de artículos con paginación
// Se puede filtrar por categoría o etiqueta

import { useState, useEffect } from 'react';
import ArticleCard from './ArticleCard';
import { articulos as articulosApi } from '../services/wordpressApi';
import './ArticleList.css';

export default function ArticleList({ titulo = 'Últimos artículos', categoria = '', etiqueta = '' }) {
  const [articulos, setArticulos] = useState([]);
  const [pagina, setPagina]       = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [cargando, setCargando]   = useState(true);
  const [error, setError]         = useState(null);

  // Cada vez que cambia la página, categoría o etiqueta, recargamos los artículos
  useEffect(() => {
    setCargando(true);
    setError(null);

    articulosApi.listar({ pagina, cantidad: 9, categoria, etiqueta })
      .then(datos => {
        setArticulos(datos.items || []);
        setTotalPaginas(datos.paginas || 1);
      })
      .catch(err => {
        console.error('Error cargando artículos:', err);
        setError(err.message);
      })
      .finally(() => setCargando(false));
  }, [pagina, categoria, etiqueta]);

  return (
    <section className="article-list" aria-label={titulo}>

      {/* Título de la sección */}
      <div className="article-list__header">
        <h2 className="article-list__titulo">{titulo}</h2>
        <div className="article-list__linea" />
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="article-list__error" role="alert">
          <p>⚠️ No se pudieron cargar los artículos.</p>
          <p style={{ fontSize: '0.82rem', color: '#c53030' }}>{error}</p>
          <button onClick={() => { setError(null); setPagina(1); }}>
            Reintentar
          </button>
        </div>
      )}

      {/* Esqueletos de carga (placeholders mientras carga) */}
      {cargando && (
        <div className="article-list__grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="article-card-skeleton" />
          ))}
        </div>
      )}

      {/* Mensaje cuando no hay artículos */}
      {!cargando && !error && articulos.length === 0 && (
        <p className="article-list__empty">
          No hay artículos publicados todavía. ¡Pronto habrá novedades! 🌸
        </p>
      )}

      {/* Grid de artículos */}
      {!cargando && articulos.length > 0 && (
        <>
          <div className="article-list__grid">
            {articulos.map((articulo, indice) => (
              <ArticleCard
                key={articulo.id || indice}
                articulo={articulo}
                destacado={indice === 0 && pagina === 1}
              />
            ))}
          </div>

          {/* Paginación (solo si hay más de una página) */}
          {totalPaginas > 1 && (
            <nav className="article-list__paginacion" aria-label="Paginación">
              <button
                className="pag-btn"
                onClick={() => setPagina(p => p - 1)}
                disabled={pagina === 1}
              >
                ← Anterior
              </button>

              <span className="pag-info">{pagina} / {totalPaginas}</span>

              <button
                className="pag-btn"
                onClick={() => setPagina(p => p + 1)}
                disabled={pagina === totalPaginas}
              >
                Siguiente →
              </button>
            </nav>
          )}
        </>
      )}

    </section>
  );
}
