// src/pages/ProfilePage.jsx
// Perfil del usuario logueado
// Si no está logueado, redirige al login

import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../services/wordpressApi';
import './ProfilePage.css';

export default function ProfilePage() {
  const { estaLogueado, logout } = useAuth();

  const [perfil, setPerfil]     = useState(null);
  const [cargando, setCargando] = useState(true);

  // Cargar los datos del perfil desde la API
  // El hook siempre se llama, pero solo hace la petición si está logueado
  useEffect(() => {
    if (!estaLogueado) return;
    auth.perfil()
      .then(datos => setPerfil(datos))
      .catch(err  => console.error('Error cargando perfil:', err))
      .finally(()  => setCargando(false));
  }, [estaLogueado]);

  // Si no está logueado, redirigir al login
  if (!estaLogueado) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  if (cargando) {
    return <div className="container profile-loading">Cargando perfil…</div>;
  }

  // Determinar qué rol mostrar en pantalla
  const rolVisible = perfil?.rol === 'administrator' ? 'Administradora' : 'Lectora';

  // Combinar provincia y país si existen
  const ubicacion = [perfil?.provincia, perfil?.pais].filter(Boolean).join(', ');

  return (
    <div className="profile-page container">

      <div className="profile-card">
        {/* Avatar con la inicial del nombre */}
        <div className="profile-card__avatar">
          {perfil?.nombre?.[0]?.toUpperCase() || '?'}
        </div>

        <div className="profile-card__info">
          <h1 className="profile-card__nombre">{perfil?.nombre}</h1>
          <p className="profile-card__email">{perfil?.email}</p>
          {ubicacion && <p className="profile-card__lugar">📍 {ubicacion}</p>}
          {perfil?.fecha_nacimiento && (
            <p className="profile-card__nac">
              🎂 {new Date(perfil.fecha_nacimiento).toLocaleDateString('es')}
            </p>
          )}
          <span className="profile-card__rol">{rolVisible}</span>
        </div>
      </div>

      {/* Acciones del perfil */}
      <div className="profile-acciones">
        <Link to="/buscar" className="btn-primary">Explorar artículos</Link>
        <button className="btn-ghost" onClick={logout}>Cerrar sesión</button>
      </div>

    </div>
  );
}
