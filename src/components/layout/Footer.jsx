// src/components/layout/Footer.jsx
// Pie de página con newsletter, links y redes sociales

import { Link } from 'react-router-dom';
import { NewsletterForm } from '../SharedComponents';
import './Footer.css';

// Redes sociales de la revista
const REDES_SOCIALES = [
  { etiqueta: 'Instagram', url: 'https://instagram.com/revistamuchacha', icono: '◎' },
  { etiqueta: 'Facebook',  url: 'https://facebook.com/revistamuchacha',  icono: 'f' },
  { etiqueta: 'X',         url: 'https://x.com/revistamuchacha',         icono: '𝕏' },
  { etiqueta: 'Telegram',  url: 'https://t.me/revistamuchacha',          icono: '✈' },
];

// Links de la sección "Explorar"
const LINKS_EXPLORAR = [
  { etiqueta: 'Nuestra historia',   ruta: '/sobre-muchacha' },
  { etiqueta: 'Artículos',          ruta: '/buscar' },
  { etiqueta: 'Talleres',           ruta: '/buscar?categoria=talleres' },
  { etiqueta: 'Podcast',            ruta: '/buscar?categoria=podcast' },
  { etiqueta: 'Galería',            ruta: '/galeria' },
  { etiqueta: 'Glosario feminista', ruta: '/buscar?categoria=glosario' },
];

export default function Footer() {
  const anioActual = new Date().getFullYear();

  return (
    <footer className="site-footer">

      {/* Sección del newsletter */}
      <div className="footer-newsletter container">
        <NewsletterForm />
      </div>

      {/* Sección principal con marca, links y cuenta */}
      <div className="footer-main container">

        {/* Información de la revista */}
        <div className="footer-brand">
          <p className="footer-logo">MUCHACHA</p>
          <p className="footer-tagline">Revista feminista para jóvenes con voz 💜</p>
          <address className="footer-contacto">
            <a href="mailto:contacto@revistamuchacha.com">
              contacto@revistamuchacha.com
            </a>
          </address>

          {/* Íconos de redes sociales */}
          <div className="footer-redes">
            {REDES_SOCIALES.map(red => (
              <a
                key={red.etiqueta}
                href={red.url}
                className="footer-red"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={red.etiqueta}
              >
                {red.icono}
              </a>
            ))}
          </div>
        </div>

        {/* Links de exploración */}
        <nav className="footer-nav" aria-label="Explorar la revista">
          <h3 className="footer-nav__titulo">Explorar</h3>
          <ul className="footer-nav__list">
            {LINKS_EXPLORAR.map(link => (
              <li key={link.ruta}>
                <Link to={link.ruta} className="footer-nav__link">
                  {link.etiqueta}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Links de cuenta */}
        <div className="footer-access">
          <h3 className="footer-nav__titulo">Mi cuenta</h3>
          <ul className="footer-nav__list">
            <li><Link to="/registrarse"    className="footer-nav__link">Registrarse</Link></li>
            <li><Link to="/iniciar-sesion" className="footer-nav__link">Iniciar sesión</Link></li>
            <li><Link to="/mi-perfil"      className="footer-nav__link">Mi perfil</Link></li>
            <li><Link to="/archivo"        className="footer-nav__link">Archivo mensual</Link></li>
          </ul>
        </div>

      </div>

      {/* Copyright */}
      <div className="footer-bottom">
        <p>© {anioActual} Revista Muchacha. Todos los derechos reservados.</p>
        <p className="footer-bottom__amor">Hecha con amor ✦ con perspectiva feminista</p>
      </div>

    </footer>
  );
}
