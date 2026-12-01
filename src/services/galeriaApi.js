// src/services/galeriaApi.js
// Llamadas a la API para obtener las imágenes y videos de la galería

const URL_WORDPRESS = import.meta.env.VITE_WP_URL || 'http://localhost/revista-muchacha';
const API_MUCHACHA  = `${URL_WORDPRESS}/wp-json/muchacha/v1`;

export const galeriaApi = {

  // Obtiene las imágenes y videos de la galería
  // tipo puede ser: 'todo', 'imagen' o 'video'
  async listar({ pagina = 1, cantidad = 20, tipo = 'todo' } = {}) {
    const params = new URLSearchParams({
      page:     pagina,
      per_page: cantidad,
      tipo:     tipo,
    });

    const respuesta = await fetch(`${API_MUCHACHA}/galeria?${params}`);

    if (!respuesta.ok) {
      throw new Error(`Error ${respuesta.status} al cargar la galería`);
    }

    return respuesta.json();
  },
};
