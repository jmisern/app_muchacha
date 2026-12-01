// src/pages/ArchivePage.jsx
// Muestra todos los artículos agrupados por mes y año

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { articulos as articulosApi } from '../services/wordpressApi';
import './ArchivePage.css';

export default function ArchivePage() {
  const [archivoMensual, setArchivoMensual] = useState([]);
  const [cargando, setCargando]             = useState(true);

  useEffect(() => {
    articulosApi.archivo()
      .then(datos => setArchivoMensual(datos))
      .catch(err  => console.error('Error cargando archivo:', err))
      .finally(()  => setCargando(false));
  }, []);

  if (cargando) {
    return (
      <div className="container archive-loading">
        Cargando archivo…
      </div>
    );
  }

  return (
    <div className="archive-page container">

      <header className="archive-header">
        <h1 className="archive-header__titulo">Archivo mensual</h1>
        <p className="archive-header__desc">
          Todos los artículos de Muchacha, organizados por fecha.
        </p>
      </header>

      {archivoMensual.length === 0 ? (
        <p className="archive-empty">Aún no hay artículos en el archivo.</p>
      ) : (
        <div className="archive-grid">
          {archivoMensual.map(item => {
            // Construir la URL con el mes y año formateados
            const mesFormateado = String(item.mes).padStart(2, '0');
            const urlFiltro     = `/buscar?fecha=${item.anio}-${mesFormateado}`;

            return (
              <Link
                key={`${item.anio}-${item.mes}`}
                to={urlFiltro}
                className="archive-card"
                aria-label={`Ver artículos de ${item.nombre}`}
              >
                <span className="archive-card__nombre">{item.nombre}</span>
                <span className="archive-card__total">
                  {item.total} artículo{item.total !== 1 ? 's' : ''}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
