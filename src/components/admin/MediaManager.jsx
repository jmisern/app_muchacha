// src/components/admin/MediaManager.jsx
// Componente para gestionar imágenes y multimedia

import { useState, useEffect } from 'react';
import { multimedia } from '../../services/wordpressApi';
import './MediaManager.css';

export default function MediaManager() {
  const [listaMedia, setListaMedia] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [subiendo, setSubiendo] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  useEffect(() => {
    cargarMedia();
  }, [pagina]);

  async function cargarMedia() {
    setCargando(true);
    setError('');
    try {
      const response = await multimedia.listar({ pagina, cantidad: 20 });
      setListaMedia(response.items);
      setTotalPaginas(response.paginas);
    } catch (err) {
      setError('Error al cargar imágenes: ' + err.message);
    } finally {
      setCargando(false);
    }
  }

  async function handleArchivoSeleccionado(e) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    // Validar que sea una imagen
    if (!archivo.type.startsWith('image/')) {
      setError('Por favor selecciona una imagen válida');
      return;
    }

    setSubiendo(true);
    setError('');

    try {
      await multimedia.subir(archivo, archivo.name);
      e.target.value = ''; // Limpiar input
      cargarMedia();
    } catch (err) {
      setError('Error al subir imagen: ' + err.message);
    } finally {
      setSubiendo(false);
    }
  }

  async function eliminarImagen(id) {
    if (!confirm('¿Eliminar esta imagen?')) return;

    try {
      await multimedia.eliminar(id);
      setListaMedia(listaMedia.filter(m => m.id !== id));
    } catch (err) {
      setError('Error al eliminar: ' + err.message);
    }
  }

  return (
    <div className="media-manager">
      <div className="manager-header">
        <h2>Galería de Imágenes</h2>
        <label className="btn-nuevo">
          ➕ Subir Imagen
          <input
            type="file"
            accept="image/*"
            onChange={handleArchivoSeleccionado}
            disabled={subiendo}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {error && <div className="error-message">{error}</div>}
      {subiendo && <div className="info-message">Subiendo imagen...</div>}

      {cargando ? (
        <p className="cargando">Cargando imágenes...</p>
      ) : listaMedia.length === 0 ? (
        <p className="vacio">No hay imágenes</p>
      ) : (
        <>
          <div className="media-grid">
            {listaMedia.map(media => (
              <div key={media.id} className="media-card">
                <div className="media-imagen">
                  <img 
                    src={media.source_url} 
                    alt={media.title?.rendered}
                    loading="lazy"
                  />
                </div>
                <div className="media-info">
                  <h4>{media.title?.rendered || 'Sin título'}</h4>
                  <p className="media-fecha">
                    {new Date(media.date).toLocaleDateString('es-ES')}
                  </p>
                </div>
                <div className="media-actions">
                  <button 
                    className="btn-copiar"
                    onClick={() => {
                      navigator.clipboard.writeText(media.source_url);
                      alert('URL copiada al portapapeles');
                    }}
                  >
                     Copiar URL
                  </button>
                  <button 
                    className="btn-eliminar"
                    onClick={() => eliminarImagen(media.id)}
                  >
                     Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>

          {totalPaginas > 1 && (
            <div className="paginacion">
              <button 
                disabled={pagina === 1}
                onClick={() => setPagina(1)}
              >
                Primera
              </button>
              <button 
                disabled={pagina === 1}
                onClick={() => setPagina(pagina - 1)}
              >
                ← Anterior
              </button>
              <span>Página {pagina} de {totalPaginas}</span>
              <button 
                disabled={pagina === totalPaginas}
                onClick={() => setPagina(pagina + 1)}
              >
                Siguiente →
              </button>
              <button 
                disabled={pagina === totalPaginas}
                onClick={() => setPagina(totalPaginas)}
              >
                Última
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
