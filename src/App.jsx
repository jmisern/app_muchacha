// src/App.jsx
// Componente principal de la aplicación
// Aquí se definen todas las rutas y se envuelve todo con el proveedor de autenticación

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Componentes de estructura (siempre visibles)
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// Protección de rutas
import ProtectedRoute from './components/ProtectedRoute';

// Páginas de la aplicación
import Home from './pages/Home';
import ArticlePage from './pages/ArticlePage';
import SearchPage from './pages/SearchPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import ArchivePage from './pages/ArchivePage';
import GalleryPage from './pages/GalleryPage';
import AdminPanel from './pages/AdminPanel';

// Estilos globales
import './styles/global.css';

function App() {
  return (
    // AuthProvider da acceso al usuario logueado en toda la app
    <AuthProvider>
      <BrowserRouter>
        <div className="app-wrapper">

          {/* Menú de navegación - siempre visible arriba */}
          <Header />

          {/* Aquí se carga el contenido según la URL */}
          <main className="main-content">
            <Routes>
              <Route path="/"                element={<Home />} />
              <Route path="/articulo/:slug"  element={<ArticlePage />} />
              <Route path="/buscar"          element={<SearchPage />} />
              <Route path="/registrarse"     element={<RegisterPage />} />
              <Route path="/iniciar-sesion"  element={<LoginPage />} />
              <Route path="/mi-perfil"       element={<ProfilePage />} />
              <Route path="/archivo"         element={<ArchivePage />} />
              <Route path="/galeria"         element={<GalleryPage />} />
              
              {/* Panel de administración - solo para admin/editor */}
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute 
                    element={<AdminPanel />}
                    rolesPermitidos={['administrator', 'editor']}
                  />
                }
              />
              
              {/* Si la ruta no existe, redirigir al inicio */}
              <Route path="*"               element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Pie de página - siempre visible abajo */}
          <Footer />

        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
