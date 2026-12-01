// src/components/AuthForms.jsx
// Formularios de registro e inicio de sesión

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthForms.css';

// ─── Formulario de Registro ───────────────────────────────────────────────────

export function RegisterForm() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  // Guardamos todos los campos del formulario en un solo estado
  const [form, setForm] = useState({
    nombre_completo:  '',
    email:            '',
    password:         '',
    confirmar_password: '',
    fecha_nacimiento: '',
    provincia:        '',
    pais:             '',
  });

  const [error, setError]     = useState('');
  const [cargando, setCargando] = useState(false);
  const [registrado, setRegistrado] = useState(false);

  // Actualiza el campo que se modificó en el formulario
  function handleChange(e) {
    setForm(anterior => ({
      ...anterior,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Validaciones básicas
    if (form.password !== form.confirmar_password) {
      return setError('Las contraseñas no coinciden.');
    }
    if (form.password.length < 8) {
      return setError('La contraseña debe tener al menos 8 caracteres.');
    }
    if (!form.fecha_nacimiento) {
      return setError('Por favor, ingresa tu fecha de nacimiento.');
    }
    if(!form.provincia) {
      return setError('Por favor, ingresa tu provincia o estado.');
    }
    if(!form.pais) {
      return setError('Por favor, ingresa tu país.');
    }
    if(!/\S+@\S+\.\S+/.test(form.email)) {
      return setError('Por favor, ingresa un correo electrónico válido.');
    }
    if(form.email.length > 255) {
      return setError('El correo electrónico es demasiado largo.');
    }
    if(form.password.length > 255) {
      return setError('La contraseña es demasiado larga.');
    }
    if(form.nombre_completo.length > 255) {
      return setError('El nombre completo es demasiado largo.');
    }
    if(form.password.includes(' ')) {
      return setError('La contraseña no puede contener espacios.');
    }
    if(form.email.toLowerCase() !== form.email) {
      return setError('El correo electrónico debe estar en minúsculas.');
    }
    if(form.nombre_completo.trim().split(' ').length < 2) {
      return setError('Por favor, ingresa tu nombre completo (nombre y apellido).');
    }
    if(form.nombre_completo.trim().length < 5) {
      return setError('El nombre completo debe tener al menos 5 caracteres.');
    }

    setCargando(true);
    try {
      const { nombre_completo, email, password, fecha_nacimiento, provincia, pais } = form;
      await register({ nombre_completo, email, password, fecha_nacimiento, provincia, pais });
      setRegistrado(true);
    } catch (err) {
      setError(err.message || 'Error al registrarse.');
    } finally {
      setCargando(false);
    }
  }

  // Pantalla de éxito después del registro
  if (registrado) {
    return (
      <div className="auth-success">
        <div className="auth-success__icon">✅</div>
        <h2>¡Cuenta creada!</h2>
        <p>Revisa tu correo electrónico para confirmar tu cuenta.</p>
        <Link to="/iniciar-sesion" className="btn-primary">Iniciar sesión</Link>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <h1 className="auth-form__titulo">Únete a Muchacha 🌸</h1>
      <p className="auth-form__desc">Crea tu cuenta para comentar y acceder a todo el contenido.</p>

      {error && <div className="auth-form__error" role="alert">{error}</div>}

      <div className="auth-form__group">
        <label htmlFor="nombre_completo">Nombre completo *</label>
        <input
          id="nombre_completo"
          name="nombre_completo"
          type="text"
          value={form.nombre_completo}
          onChange={handleChange}
          required
        />
      </div>

      <div className="auth-form__group">
        <label htmlFor="reg-email">Correo electrónico *</label>
        <input
          id="reg-email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />
      </div>

      <div className="auth-form__row">
        <div className="auth-form__group">
          <label htmlFor="password">Contraseña *</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={8}
          />
        </div>
        <div className="auth-form__group">
          <label htmlFor="confirmar_password">Confirmar contraseña *</label>
          <input
            id="confirmar_password"
            name="confirmar_password"
            type="password"
            value={form.confirmar_password}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="auth-form__group">
        <label htmlFor="fecha_nacimiento">Fecha de nacimiento</label>
        <input
          id="fecha_nacimiento"
          name="fecha_nacimiento"
          type="date"
          value={form.fecha_nacimiento}
          required
          onChange={handleChange}

        />
      </div>

      <div className="auth-form__row">
        <div className="auth-form__group">
          <label htmlFor="provincia">Provincia / Estado</label>
          <input
            id="provincia"
            name="provincia"
            type="text"
            value={form.provincia}
            onChange={handleChange}
            required
          />
        </div>
        <div className="auth-form__group">
          <label htmlFor="pais">País</label>
          <input
            id="pais"
            name="pais"
            type="text"
            value={form.pais}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <button type="submit" className="btn-primary auth-form__submit" disabled={cargando}>
        {cargando ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>

      <p className="auth-form__link">
        ¿Ya tienes cuenta? <Link to="/iniciar-sesion">Inicia sesión</Link>
      </p>
    </form>
  );
}

// ─── Formulario de Inicio de Sesión ──────────────────────────────────────────

export function LoginForm() {
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setCargando(true);

    if(!email || !password) {
      setError('Por favor, ingresa tu correo y contraseña.');
      setCargando(false);
      return;
    }
    if(password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      setCargando(false);
      return;
    }
    if(!/\S+@\S+\.\S+/.test(email)) {
      setError('Por favor, ingresa un correo electrónico válido.');
      setCargando(false);
      return;
    }
    if(email.length > 255) {
      setError('El correo electrónico es demasiado largo.');
      setCargando(false);
      return;
    }
    if(password.length > 255) {
      setError('La contraseña es demasiado larga.');
      setCargando(false);
      return;
    }
    if(email.includes(' ')) {
      setError('El correo electrónico no puede contener espacios.');
      setCargando(false);
      return;
    }
    
    if(email.toLowerCase() !== email) {
      setError('El correo electrónico debe estar en minúsculas.');
      setCargando(false);
      return;
    }

    try {
      await login(email, password);
      navigate('/'); // Redirigir al inicio después de loguearse
    } catch (err) {
      setError(err.message || 'Correo o contraseña incorrectos.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <h1 className="auth-form__titulo">Bienvenida 💜</h1>
      <p className="auth-form__desc">Ingresa a tu cuenta de Muchacha.</p>

      {error && <div className="auth-form__error" role="alert">{error}</div>}

      <div className="auth-form__group">
        <label htmlFor="login-email">Correo electrónico</label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="auth-form__group">
        <label htmlFor="login-password">Contraseña</label>
        <input
          id="login-password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
      </div>

      <button type="submit" className="btn-primary auth-form__submit" disabled={cargando}>
        {cargando ? 'Ingresando…' : 'Iniciar sesión'}
      </button>

      <p className="auth-form__link">
        ¿No tienes cuenta? <Link to="/registrarse">Regístrate gratis</Link>
      </p>
    </form>
  );
}
