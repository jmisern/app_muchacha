// src/pages/AdminPanel.jsx
// Panel principal de administración para gestionar artículos, banners e imágenes

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ArticlesManager from '../components/admin/ArticlesManager';
import BannersManager from '../components/admin/BannersManager';
import MediaManager from '../components/admin/MediaManager';
import './AdminPanel.css';

export default function AdminPanel() {
  const { usuario } = useAuth();
  const [seccionActiva, setSeccionActiva] = useState('articulos');

  // Mostrar quién está logueado y su rol
  const nombreRol = {
    'administrator': 'Administrador',
    'editor': 'Editor',
    'lector_registrado': 'Lector'
  }[usuario?.rol] || usuario?.rol || 'Desconocido';

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <div className="admin-titulo">
          <h1>Panel de Administración</h1>
          <p className="bienvenida">Hola, <strong>{usuario?.nombre}</strong> ({nombreRol})</p>
        </div>
      </div>

      <div className="admin-container">
        {/* Barra lateral de navegación */}
        <aside className="admin-sidebar">
          <nav className="admin-nav">
            <button
              className={`nav-item ${seccionActiva === 'articulos' ? 'activo' : ''}`}
              onClick={() => setSeccionActiva('articulos')}
            >
               Artículos
            </button>

            <button
              className={`nav-item ${seccionActiva === 'banners' ? 'activo' : ''}`}
              onClick={() => setSeccionActiva('banners')}
            >
               Banners
            </button>

            <button
              className={`nav-item ${seccionActiva === 'multimedia' ? 'activo' : ''}`}
              onClick={() => setSeccionActiva('multimedia')}
            >
               Galería
            </button>
          </nav>
        </aside>

        {/* Contenido principal */}
        <main className="admin-content">
          {seccionActiva === 'articulos' && <ArticlesManager />}
          {seccionActiva === 'banners' && <BannersManager />}
          {seccionActiva === 'multimedia' && <MediaManager />}
        </main>
      </div>
    </div>
  );
}
