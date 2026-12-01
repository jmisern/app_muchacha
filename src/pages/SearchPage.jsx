// src/pages/SearchPage.jsx
// Página de búsqueda con filtros por texto, categoría y fecha

import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { articulos as articulosApi, categorias as categoriasApi } from '../services/wordpressApi';
import ArticleCard from '../components/ArticleCard';
import './SearchPage.css';

export default function SearchPage() {
  // searchParams lee los parámetros de la URL, ejemplo: /buscar?q=salud&categoria=tips
  const [searchParams, setSearchParams] = useSearchParams();

  const [resultados, setResultados] = useState([]);
  const [totalResultados, setTotalResultados] = useState(0);
  const [totalPaginas, setTotalPaginas]       = useState(1);
  const [cargando, setCargando]               = useState(false);
  const [listaCategorias, setListaCategorias] = useState([]);

  // Leer los filtros actuales desde la URL
  const textoBusqueda = searchParams.get('q')         || '';
  const categoriaActual = searchParams.get('categoria') || '';
  const fechaActual     = searchParams.get('fecha')     || '';
  const paginaActual    = parseInt(searchParams.get('page') || '1');

  // Cargar categorías una sola vez al inicio
  useEffect(() => {
    categoriasApi.listar()
      .then(datos => setListaCategorias(datos))
      .catch(err  => console.error('Error cargando categorías:', err));
  }, []);

  // Buscar artículos cada vez que cambia algún filtro
  useEffect(() => {
    setCargando(true);

    articulosApi.buscar({
      texto:     textoBusqueda,
      categoria: categoriaActual,
      fecha:     fechaActual,
      pagina:    paginaActual,
    })
      .then(datos => {
        setResultados(datos.items || []);
        setTotalResultados(datos.total || 0);
        setTotalPaginas(datos.paginas || 1);
      })
      .catch(err => console.error('Error en búsqueda:', err))
      .finally(() => setCargando(false));
  }, [textoBusqueda, categoriaActual, fechaActual, paginaActual]);

  // Actualiza un filtro en la URL (y borra la página para volver a la 1)
  function actualizarFiltro(clave, valor) {
    const nuevosParams = new URLSearchParams(searchParams);
    if (valor) {
      nuevosParams.set(clave, valor);
    } else {
      nuevosParams.delete(clave);
    }
    nuevosParams.delete('page'); // Volver a la página 1
    setSearchParams(nuevosParams);
  }

  function cambiarPagina(numeroPagina) {
    const nuevosParams = new URLSearchParams(searchParams);
    nuevosParams.set('page', numeroPagina);
    setSearchParams(nuevosParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function limpiarFiltros() {
    setSearchParams({});
  }

  const hayFiltrosActivos = textoBusqueda || categoriaActual || fechaActual;

  return (
    <div className="search-page container">

      {/* Título de la página */}
      <header className="search-page__header">
        <h1 className="search-page__titulo">
          {textoBusqueda
            ? <>Resultados para "<em>{textoBusqueda}</em>"</>
            : 'Explorar artículos'
          }
        </h1>
        {!cargando && (
          <p className="search-page__total">
            {totalResultados} artículo{totalResultados !== 1 ? 's' : ''} encontrado{totalResultados !== 1 ? 's' : ''}
          </p>
        )}
      </header>

      {/* Filtros de búsqueda */}
      <div className="search-filters" role="search">

        {/* Filtro por texto */}
        <div className="search-filters__group">
          <label htmlFor="filtro-texto" className="sr-only">Buscar por texto</label>
          <input
            id="filtro-texto"
            type="search"
            className="search-filters__input"
            placeholder="Buscar…"
            defaultValue={textoBusqueda}
            onKeyDown={e => e.key === 'Enter' && actualizarFiltro('q', e.target.value)}
            onBlur={e => actualizarFiltro('q', e.target.value)}
          />
        </div>

        {/* Filtro por categoría */}
        <div className="search-filters__group">
          <label htmlFor="filtro-categoria" className="sr-only">Categoría</label>
          <select
            id="filtro-categoria"
            className="search-filters__select"
            value={categoriaActual}
            onChange={e => actualizarFiltro('categoria', e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {listaCategorias.map(cat => (
              <option key={cat.id} value={cat.slug}>{cat.name}</option>
            ))}
          </select>
        </div>

        {/* Filtro por mes */}
        <div className="search-filters__group">
          <label htmlFor="filtro-fecha" className="sr-only">Mes y año</label>
          <input
            id="filtro-fecha"
            type="month"
            className="search-filters__input"
            value={fechaActual}
            onChange={e => actualizarFiltro('fecha', e.target.value)}
          />
        </div>

        {/* Botón para limpiar todos los filtros */}
        {hayFiltrosActivos && (
          <button className="search-filters__clear btn-ghost btn-sm" onClick={limpiarFiltros}>
            Limpiar filtros ✕
          </button>
        )}
      </div>

      {/* Resultados */}
      {cargando ? (
        // Esqueletos de carga
        <div className="search-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="article-card-skeleton" />
          ))}
        </div>

      ) : resultados.length === 0 ? (
        // Sin resultados
        <div className="search-empty">
          <p>No encontramos artículos con esos criterios 🌸</p>
          <p className="search-empty__hint">Prueba con otras palabras o elimina algún filtro.</p>
        </div>

      ) : (
        // Grid de resultados
        <>
          <div className="search-grid">
            {resultados.map(articulo => (
              <ArticleCard key={articulo.id} articulo={articulo} />
            ))}
          </div>

          {/* Paginación */}
          {totalPaginas > 1 && (
            <nav className="search-pag">
              <button
                className="pag-btn"
                onClick={() => cambiarPagina(paginaActual - 1)}
                disabled={paginaActual === 1}
              >
                ← Anterior
              </button>
              <span className="pag-info">{paginaActual} / {totalPaginas}</span>
              <button
                className="pag-btn"
                onClick={() => cambiarPagina(paginaActual + 1)}
                disabled={paginaActual === totalPaginas}
              >
                Siguiente →
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
