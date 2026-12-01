// src/pages/LoginPage.jsx
// Página de inicio de sesión

import { LoginForm } from '../components/AuthForms';
import './AuthPages.css';

export default function LoginPage() {
  return (
    <div className="auth-page container">
      {/* Fondo decorativo */}
      <div className="auth-page__bg" />
      {/* Formulario de inicio de sesión */}
      <LoginForm />
    </div>
  );
}
