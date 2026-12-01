// src/components/admin/BannersManager.jsx
// Componente para gestionar banners

import { useState, useEffect } from 'react';
import { banners } from '../../services/wordpressApi';
import BannerForm from './BannerForm';
import './BannersManager.css';

export default function BannersManager() {
  const [listaBanners, setListaBanners] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [bannerEditando, setBannerEditando] = useState(null);

  useEffect(() => {
    cargarBanners();
  }, []);

  async function cargarBanners() {
    setCargando(true);
    setError('');
    try {
      const response = await banners.listarTodos();
      setListaBanners(response.items);
    } catch (err) {
      setError('Error al cargar banners: ' + err.message);
    } finally {
      setCargando(false);
    }
  }

  async function eliminarBanner(id) {
    if (!confirm('¿Eliminar este banner?')) return;

    try {
      await banners.eliminar(id);
      setListaBanners(listaBanners.filter(b => b.id !== id));
    } catch (err) {
      setError('Error al eliminar: ' + err.message);
    }
  }

  return (
    <div className="banners-manager">
      <div className="manager-header">
        <h2>Gestión de Banners</h2>
        <button className="btn-nuevo" onClick={() => setShowForm(true)}>
          ➕ Nuevo Banner
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <BannerForm 
          banner={bannerEditando}
          onSave={() => {
            setShowForm(false);
            setBannerEditando(null);
            cargarBanners();
          }}
          onCancel={() => {
            setShowForm(false);
            setBannerEditando(null);
          }}
        />
      )}

      {cargando ? (
        <p className="cargando">Cargando banners...</p>
      ) : listaBanners.length === 0 ? (
        <p className="vacio">No hay banners</p>
      ) : (
        <div className="banners-grid">
          {listaBanners.map(banner => (
            <div key={banner.id} className="banner-card">
              {banner.featured_media && (
                <img src={banner.imagen_url} alt={banner.title?.rendered} className="banner-imagen" />
              )}
              <div className="banner-info">
                <h3>{banner.title?.rendered}</h3>
                <p className="banner-orden">Orden: {banner.banner_orden || 'N/A'}</p>
              </div>
              <div className="banner-actions">
                <button className="btn-editar" onClick={() => {
                  setBannerEditando(banner);
                  setShowForm(true);
                }}>
                   Editar
                </button>
                <button className="btn-eliminar" onClick={() => eliminarBanner(banner.id)}>
                   Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
