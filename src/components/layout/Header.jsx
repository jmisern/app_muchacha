// src/components/layout/Header.jsx
// Barra de navegación superior, siempre visible en toda la app

import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SearchBar } from '../SharedComponents';
import './Header.css';

// Opciones del menú de navegación
const MENU_NAVEGACION = [
  { etiqueta: 'Inicio',    ruta: '/'        },
  { etiqueta: 'Artículos', ruta: '/buscar'  },
  { etiqueta: 'Galería',   ruta: '/galeria' },
  { etiqueta: 'Archivo',   ruta: '/archivo' },
];

export default function Header() {
  const { usuario, logout, estaLogueado } = useAuth();
  const [menuAbierto, setMenuAbierto]     = useState(false);
  const [busquedaAbierta, setBusquedaAbierta] = useState(false);
  const navigate = useNavigate();

  function cerrarSesion() {
    logout();
    navigate('/');
    setMenuAbierto(false);
  }

  return (
    <header className="site-header">
      <div className="site-header__inner container">

        {/* Logo */}
        <Link to="/" className="site-header__logo" aria-label="Revista Muchacha - Inicio">
          <span className="logo-text">MUCHACHA</span>
          <span className="logo-sub">revista</span>
        </Link>

        {/* Menú de navegación (visible en pantallas grandes) */}
        <nav className="site-header__nav" aria-label="Navegación principal">
          {MENU_NAVEGACION.map(({ etiqueta, ruta }) => (
            <NavLink
              key={ruta}
              to={ruta}
              end={ruta === '/'} // Solo marca "Inicio" como activo en la ruta exacta
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {etiqueta}
            </NavLink>
          ))}
        </nav>

        {/* Botones de acción (buscar, usuario, hamburguesa) */}
        <div className="site-header__actions">

          {/* Botón de búsqueda */}
          <button
            className="header-icon-btn"
            onClick={() => setBusquedaAbierta(abierta => !abierta)}
            aria-label="Abrir búsqueda"
          >
            🔍
          </button>

          {/* Si está logueado mostramos su avatar, si no los botones de entrar */}
          {estaLogueado ? (
            <div className="header-user">
              <Link to="/mi-perfil" className="header-user__avatar" aria-label="Mi perfil">
                {usuario?.nombre?.[0]?.toUpperCase() || '?'}
              </Link>
              {/* Link al panel admin si es editor o administrador */}
              {(usuario?.rol === 'administrator' || usuario?.rol === 'editor') && (
                <button onClick={() => navigate('/admin')} className="header-icon-btn" title="Panel de Administración">
                  ⚙️Panel de Administración
                </button>
              )}
              <button className="header-icon-btn" onClick={cerrarSesion} title="Cerrar sesión">
                ↩ Cerrar sesion
              </button>
            </div>
          ) : (
            <div className="header-auth">
              <Link to="/iniciar-sesion" className="btn-ghost btn-sm">Entrar</Link>
              <Link to="/registrarse" className="btn-primary btn-sm">Registrarse</Link>
            </div>
          )}

          {/* Botón hamburguesa (visible solo en móvil) */}
          <button
            className="header-hamburger"
            onClick={() => setMenuAbierto(abierto => !abierto)}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Barra de búsqueda expandible */}
      {busquedaAbierta && (
        <div className="site-header__search-bar container">
          <SearchBar compact />
          <button className="header-icon-btn" onClick={() => setBusquedaAbierta(false)}>✕</button>
        </div>
      )}

      {/* Menú móvil desplegable */}
      {menuAbierto && (
        <nav className="mobile-menu" aria-label="Menú móvil">
          {MENU_NAVEGACION.map(({ etiqueta, ruta }) => (
            <NavLink
              key={ruta}
              to={ruta}
              className="mobile-menu__link"
              onClick={() => setMenuAbierto(false)}
            >
              {etiqueta}
            </NavLink>
          ))}

          {estaLogueado ? (
            <>
              <Link to="/mi-perfil" className="mobile-menu__link" onClick={() => setMenuAbierto(false)}>
                Mi perfil
              </Link>
              {/* Link al panel admin si es editor o administrador */}
              {(usuario?.rol === 'administrator' || usuario?.rol === 'editor') && (
                <Link to="/admin" className="mobile-menu__link" onClick={() => setMenuAbierto(false)}>
                  ⚙️ Panel de Administración
                </Link>
              )}
              <button className="mobile-menu__link mobile-menu__link--btn" onClick={cerrarSesion}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link to="/iniciar-sesion" className="mobile-menu__link" onClick={() => setMenuAbierto(false)}>
                Iniciar sesión
              </Link>
              <Link to="/registrarse" className="mobile-menu__link mobile-menu__link--highlight" onClick={() => setMenuAbierto(false)}>
                Registrarse
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
