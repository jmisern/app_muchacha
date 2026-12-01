// src/components/admin/BannerForm.jsx
// Formulario para crear y editar banners

import { useState, useEffect } from 'react';
import { banners } from '../../services/wordpressApi';
import './BannerForm.css';

export default function BannerForm({ banner, onSave, onCancel }) {
  const [datos, setDatos] = useState({
    titulo: '',
    url: '',
    orden: '',
    estado: 'draft',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (banner) {
      setDatos({
        titulo: banner.title?.rendered || '',
        url: banner.banner_url || '',
        orden: banner.banner_orden || '',
        estado: banner.status || 'draft',
      });
    }
  }, [banner]);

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
      if (banner?.id) {
        await banners.actualizar(banner.id, datos);
      } else {
        await banners.crear(datos);
      }
      onSave();
    } catch (err) {
      setError('Error al guardar: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="banner-form-overlay">
      <div className="banner-form-container">
        <div className="form-header">
          <h3>{banner ? 'Editar Banner' : 'Nuevo Banner'}</h3>
          <button className="btn-cerrar" onClick={onCancel}>✕</button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form className="banner-form">
          <div className="form-group">
            <label htmlFor="titulo">Título *</label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              value={datos.titulo}
              onChange={handleInputChange}
              placeholder="Título del banner"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="url">URL de destino</label>
            <input
              type="url"
              id="url"
              name="url"
              value={datos.url}
              onChange={handleInputChange}
              placeholder="https://ejemplo.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="orden">Orden (1 = primero)</label>
            <input
              type="number"
              id="orden"
              name="orden"
              value={datos.orden}
              onChange={handleInputChange}
              min="1"
            />
          </div>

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
