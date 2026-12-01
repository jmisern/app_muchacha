// src/components/admin/ArticleForm.jsx
// Formulario para crear y editar artículos

import { useState, useEffect } from 'react';
import { articulos, categorias as categoriasService, multimedia } from '../../services/wordpressApi';
import './ArticleForm.css';

export default function ArticleForm({ articulo, onSave, onCancel }) {
  const [datos, setDatos] = useState({
    titulo: '',
    contenido: '',
    extracto: '',
    subtitulo: '',
    video_url: '',
    estado: 'draft',
    imagen_id: 0,
    galeria_ids: [],
  });

  const [categorias, setCategorias] = useState([]);
  const [cargandoCategorias, setCargandoCategorias] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Cargar categorías
  useEffect(() => {
    cargarCategorias();
  }, []);

  // Llenar form si es edición
  useEffect(() => {
    if (articulo) {
      setDatos({
        titulo: articulo.titulo || '',
        contenido: articulo.contenido || '',
        extracto: articulo.extracto || '',
        subtitulo: articulo.subtitulo || '',
        video_url: articulo.video_url || '',
        estado: articulo.estado || 'draft',
        imagen_id: articulo.featured_media || 0,
        galeria_ids: articulo.galeria_urls?.map(url => {
          // Extraer ID de la URL si es posible
          const match = url.match(/\/(\d+)\.jpg/) || url.match(/\/(\d+)\.png/);
          return match ? match[1] : 0;
        }) || [],
      });
    }
  }, [articulo]);

  async function cargarCategorias() {
    try {
      const response = await categoriasService.listar();
      setCategorias(response);
    } catch (err) {
      console.error('Error cargando categorías:', err);
    } finally {
      setCargandoCategorias(false);
    }
  }

  function handleInputChange(e) {
    const { name, value } = e.target;
    setDatos(prev => ({ ...prev, [name]: value }));
  }

  async function handleGuardar() {
    if (!datos.titulo.trim()) {
      setError('El título es requerido');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (articulo?.id) {
        // Actualizar
        await articulos.actualizar(articulo.id, datos);
      } else {
        // Crear
        await articulos.crear(datos);
      }
      onSave();
    } catch (err) {
      setError('Error al guardar: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="article-form-overlay">
      <div className="article-form-container">
        <div className="form-header">
          <h3>{articulo ? 'Editar Artículo' : 'Nuevo Artículo'}</h3>
          <button className="btn-cerrar" onClick={onCancel}>✕</button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form className="article-form">
          {/* Título */}
          <div className="form-group">
            <label htmlFor="titulo">Título *</label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              value={datos.titulo}
              onChange={handleInputChange}
              placeholder="Título del artículo"
              required
            />
          </div>

          {/* Subtítulo */}
          <div className="form-group">
            <label htmlFor="subtitulo">Subtítulo</label>
            <input
              type="text"
              id="subtitulo"
              name="subtitulo"
              value={datos.subtitulo}
              onChange={handleInputChange}
              placeholder="Subtítulo (opcional)"
            />
          </div>

          {/* Extracto */}
          <div className="form-group">
            <label htmlFor="extracto">Extracto</label>
            <textarea
              id="extracto"
              name="extracto"
              value={datos.extracto}
              onChange={handleInputChange}
              placeholder="Breve descripción (se muestra en listados)"
              rows="3"
            />
          </div>

          {/* Contenido */}
          <div className="form-group">
            <label htmlFor="contenido">Contenido *</label>
            <textarea
              id="contenido"
              name="contenido"
              value={datos.contenido}
              onChange={handleInputChange}
              placeholder="Contenido principal del artículo"
              rows="8"
              required
            />
          </div>

          {/* Video URL */}
          <div className="form-group">
            <label htmlFor="video_url">URL de Video (YouTube)</label>
            <input
              type="url"
              id="video_url"
              name="video_url"
              value={datos.video_url}
              onChange={handleInputChange}
              placeholder="https://www.youtube.com/embed/..."
            />
          </div>

          {/* Estado */}
          <div className="form-group">
            <label htmlFor="estado">Estado</label>
            <select
              id="estado"
              name="estado"
              value={datos.estado}
              onChange={handleInputChange}
            >
              <option value="draft">Borrador</option>
              <option value="publish">Publicado</option>
            </select>
          </div>

          {/* Botones de acción */}
          <div className="form-actions">
            <button
              type="button"
              className="btn-guardar"
              onClick={handleGuardar}
              disabled={saving}
            >
              {saving ? '⏳ Guardando...' : '✓ Guardar'}
            </button>
            <button
              type="button"
              className="btn-cancelar"
              onClick={onCancel}
              disabled={saving}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
