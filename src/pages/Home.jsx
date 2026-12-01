// src/pages/Home.jsx
// Página de inicio: muestra el carrusel de banners y los artículos recientes

import BannerCarousel from '../components/BannerCarousel';
import ArticleList from '../components/ArticleList';
import './Home.css';

export default function Home() {
  return (
    <div className="home-page">
      {/* Carrusel de banners */}
      <BannerCarousel />

      {/* Lista de artículos recientes */}
      <div className="container">
        <ArticleList titulo="Lo más reciente" />
      </div>
    </div>
  );
}
