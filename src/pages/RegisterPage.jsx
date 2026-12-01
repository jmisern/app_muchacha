// src/pages/RegisterPage.jsx
// Página de registro de nuevo usuario

import { RegisterForm } from '../components/AuthForms';
import './AuthPages.css';

export default function RegisterPage() {
  return (
    <div className="auth-page container">
      {/* Fondo decorativo */}
      <div className="auth-page__bg" />
      {/* Formulario de registro */}
      <RegisterForm />
    </div>
  );
}
