// src/context/AuthContext.jsx
// Maneja el estado de autenticación en toda la aplicación
// Cualquier componente puede saber si el usuario está logueado usando useAuth()

import { createContext, useContext, useState } from 'react';
import { auth } from '../services/wordpressApi';

// Creamos el contexto (es como una "variable global" de React)
const AuthContext = createContext(null);

// Este componente envuelve toda la app y comparte el estado de sesión
export function AuthProvider({ children }) {
  // Estado del usuario actual (null si no está logueado)
  const [usuario, setUsuario] = useState(auth.getUser());
  const [cargando, setCargando] = useState(false);

  // Función para iniciar sesión
  async function login(email, password) {
    setCargando(true);
    try {
      await auth.login(email, password);
      // Después del login, actualizamos el usuario en el estado
      setUsuario(auth.getUser());
    } finally {
      setCargando(false);
    }
  }

  // Función para cerrar sesión
  function logout() {
    auth.logout();
    setUsuario(null);
  }

  // Función para registrar un nuevo usuario
  async function register(datos) {
    setCargando(true);
    try {
      return await auth.registrar(datos);
    } finally {
      setCargando(false);
    }
  }

  // Valores que estarán disponibles en toda la app
  const valores = {
    usuario,
    cargando,
    login,
    logout,
    register,
    estaLogueado: usuario !== null,
  };

  return (
    <AuthContext.Provider value={valores}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizado para usar el contexto fácilmente
// Uso: const { usuario, login, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
