// src/main.jsx
// Punto de entrada de la aplicación React
// Este archivo arranca todo y conecta React con el HTML (index.html)

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// StrictMode ayuda a detectar errores durante el desarrollo
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
