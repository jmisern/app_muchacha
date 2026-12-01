// src/components/ProtectedRoute.jsx
// Componente que protege rutas solo para usuarios autenticados con ciertos roles

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Componente que protege una ruta
 * @param {React.ReactNode} element - El componente a renderizar si está autorizado
 * @param {string[]} rolesPermitidos - Array de roles permitidos (ej: ['administrator', 'editor'])
 */
export default function ProtectedRoute({ element, rolesPermitidos = [] }) {
  const { usuario, estaLogueado } = useAuth();

  // Si no está logueado, redirigir a login
  if (!estaLogueado) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  // Si se especificaron roles permitidos, verificar si el usuario tiene uno de ellos
  if (rolesPermitidos.length > 0) {
    const esAdmin = rolesPermitidos.includes(usuario?.rol);
    if (!esAdmin) {
      // En lugar de redirigir, mostrar un mensaje de error claro
      const rolesRequeridos = rolesPermitidos.map(r => {
        const nombres = {
          'administrator': 'Administrador',
          'editor': 'Editor'
        };
        return nombres[r] || r;
      }).join(', ');

      return (
        <div style={{
          padding: '2rem',
          textAlign: 'center',
          maxWidth: '500px',
          margin: '4rem auto'
        }}>
          <h2 style={{ color: '#c33' }}>❌ Acceso denegado</h2>
          <p>Necesitas tener rol de <strong>{rolesRequeridos}</strong>.</p>
          <p style={{ color: '#666' }}>Tu rol actual es: <strong>{usuario?.rol || 'Desconocido'}</strong></p>
          <p style={{ fontSize: '0.9rem', color: '#999' }}>
            Contacta al administrador si crees que es un error.
          </p>
        </div>
      );
    }
  }

  // Si todo está bien, renderizar el componente
  return element;
}
