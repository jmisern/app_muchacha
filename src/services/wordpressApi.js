// src/services/wordpressApi.js
// Todas las llamadas a la API de WordPress están aquí
// Separado del resto de la app para mantener el código organizado

// URL base del WordPress (se configura en el archivo .env)
const URL_WORDPRESS = import.meta.env.VITE_WP_URL || 'http://localhost/revista-muchacha';
const API_WP        = `${URL_WORDPRESS}/wp-json/wp/v2`;
const API_MUCHACHA  = `${URL_WORDPRESS}/wp-json/muchacha/v1`;

// ─── Helpers de autenticación ────────────────────────────────────────────────

// Obtiene el token guardado en el navegador
function obtenerToken() {
  return localStorage.getItem('muchacha_token');
}

// Arma los headers para peticiones que requieren autenticación
function headersAuth() {
  const token = obtenerToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Procesa la respuesta del servidor y lanza error si algo salió mal
async function procesarRespuesta(respuesta) {
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    const mensaje = datos.message || datos.mensaje || `Error ${respuesta.status}`;
    throw new Error(mensaje);
  }
  return datos;
}

// ─── Helper para obtener artículos con paginación ────────────────────────────

async function fetchArticulos(endpoint, params) {
  const url = `${API_WP}/${endpoint}?${params}`;
  let respuesta;

  try {
    respuesta = await fetch(url);
  } catch {
    // Error de red (sin conexión, etc.)
    return null;
  }

  if (!respuesta.ok) return null;

  const datos = await respuesta.json().catch(() => []);

  return {
    items:        Array.isArray(datos) ? datos : [],
    total:        parseInt(respuesta.headers.get('X-WP-Total') || '0'),
    totalPaginas: parseInt(respuesta.headers.get('X-WP-TotalPages') || '1'),
  };
}

// ─── Normalización de artículos ──────────────────────────────────────────────
// WordPress puede devolver los datos en distintos formatos.
// Esta función los convierte siempre al mismo formato simple.

function obtenerImagenUrl(articulo) {
  // Intentamos encontrar la imagen en diferentes lugares
  if (articulo.featured_image_url) return articulo.featured_image_url;
  if (articulo.imagen_url) return articulo.imagen_url;

  // Si viene con _embedded (WordPress incluye los medios relacionados)
  try {
    const medios = articulo._embedded?.['wp:featuredmedia'];
    if (medios && medios.length > 0) {
      const medio = medios[0];
      return (
        medio?.media_details?.sizes?.large?.source_url  ||
        medio?.media_details?.sizes?.medium?.source_url ||
        medio?.source_url ||
        null
      );
    }
  } catch {
    // Si hay cualquier error, simplemente no hay imagen
  }

  return null;
}

function normalizarArticulo(articulo) {
  // Convertimos el artículo al formato que usa nuestra app
  return {
    id:          articulo.id,
    slug:        articulo.slug,
    titulo:      articulo.title?.rendered    || articulo.titulo    || '',
    subtitulo:   articulo.subtitulo          || '',
    extracto:    articulo.excerpt?.rendered  || articulo.extracto  || '',
    contenido:   articulo.content?.rendered  || articulo.contenido || '',
    autor:       articulo.author_name        || articulo._embedded?.author?.[0]?.name || '',
    fecha:       (articulo.date || articulo.fecha || '').slice(0, 10),
    imagen_url:  obtenerImagenUrl(articulo),
    categorias:  articulo._embedded?.['wp:term']?.[0]?.map(c => c.name) || articulo.categorias || [],
    etiquetas:   articulo._embedded?.['wp:term']?.[1]?.map(t => t.name) || articulo.etiquetas  || [],
    video_url:   articulo.video_url    || '',
    galeria_urls:articulo.galeria_urls || [],
    _embedded:   articulo._embedded,
  };
}

// ─── ARTÍCULOS ───────────────────────────────────────────────────────────────

export const articulos = {

  // Obtiene una lista de artículos con paginación
  // Primero busca en el tipo personalizado "articulo", si no encuentra nada
  // busca en las entradas normales de WordPress
  async listar({ pagina = 1, cantidad = 10, categoria = '', etiqueta = '' } = {}) {
    const params = new URLSearchParams({
      page:     pagina,
      per_page: cantidad,
      _embed:   'true',
      status:   'publish',
    });

    if (categoria) params.set('categories', categoria);
    if (etiqueta)  params.set('tags', etiqueta);

    // Primero probamos con el tipo personalizado "articulo"
    let resultado = await fetchArticulos('articulos', params);

    // Si no hay resultados, probamos con las entradas normales
    if (!resultado || resultado.items.length === 0) {
      resultado = await fetchArticulos('posts', params);
    }

    if (!resultado) {
      return { items: [], total: 0, paginas: 1 };
    }

    return {
      items:   resultado.items.map(normalizarArticulo),
      total:   resultado.total,
      paginas: resultado.totalPaginas,
    };
  },

  // Obtiene un artículo específico por su slug (el nombre en la URL)
  async porSlug(slug) {
    const params = `slug=${slug}&_embed=true&status=publish`;

    // Primero buscamos en el tipo personalizado
    let respuesta = await fetch(`${API_WP}/articulos?${params}`);
    let datos = respuesta.ok ? await respuesta.json().catch(() => []) : [];

    // Si no encontramos, buscamos en entradas normales
    if (datos.length === 0) {
      respuesta = await fetch(`${API_WP}/posts?${params}`);
      datos = respuesta.ok ? await respuesta.json().catch(() => []) : [];
    }

    if (datos.length === 0) {
      throw new Error('Artículo no encontrado');
    }

    return normalizarArticulo(datos[0]);
  },

  // Obtiene los artículos destacados para la página principal
  async destacados() {
    const respuesta = await fetch(`${API_MUCHACHA}/destacados`);

    if (!respuesta.ok) {
      // Si el endpoint personalizado falla, usamos los más recientes
      const fallback = await fetchArticulos('posts', new URLSearchParams({
        per_page: 5,
        _embed:   'true',
        status:   'publish',
      }));
      return fallback ? fallback.items.map(normalizarArticulo) : [];
    }

    const datos = await respuesta.json().catch(() => []);
    return Array.isArray(datos) ? datos.map(normalizarArticulo) : [];
  },

  // Busca artículos por texto, categoría o fecha
  async buscar({ texto = '', categoria = '', fecha = '', pagina = 1 } = {}) {
    const params = new URLSearchParams({ page: pagina });
    if (texto)     params.set('q', texto);
    if (categoria) params.set('categoria', categoria);
    if (fecha)     params.set('fecha', fecha);

    const respuesta = await fetch(`${API_MUCHACHA}/buscar?${params}`);

    if (!respuesta.ok) {
      // Fallback a la búsqueda nativa de WordPress
      const wpParams = new URLSearchParams({
        page:     pagina,
        per_page: 10,
        _embed:   'true',
        status:   'publish',
      });
      if (texto)     wpParams.set('search', texto);
      if (categoria) wpParams.set('categories', categoria);

      const fallback = await fetchArticulos('posts', wpParams);
      return {
        total:   fallback?.total        || 0,
        paginas: fallback?.totalPaginas || 1,
        items:   fallback ? fallback.items.map(normalizarArticulo) : [],
      };
    }

    const datos = await respuesta.json().catch(() => ({}));
    return {
      total:   datos.total   || 0,
      paginas: datos.paginas || 1,
      items:   (datos.items  || []).map(normalizarArticulo),
    };
  },

  // Obtiene el listado de artículos agrupados por mes
  async archivo() {
    const respuesta = await fetch(`${API_MUCHACHA}/archivo-mensual`);
    return procesarRespuesta(respuesta);
  },

  // Obtiene un artículo por ID (incluyendo borradores)
  async porId(id) {
    const respuesta = await fetch(`${API_WP}/articulos/${id}?_embed=true&_envelope=true`, {
      headers: headersAuth(),
    });

    if (!respuesta.ok) {
      // Fallback a posts normales
      const fallback = await fetch(`${API_WP}/posts/${id}?_embed=true&_envelope=true`, {
        headers: headersAuth(),
      });
      if (!fallback.ok) throw new Error('Artículo no encontrado');
      return normalizarArticulo(await fallback.json());
    }

    return normalizarArticulo(await respuesta.json());
  },

  // Crea un nuevo artículo (requiere autenticación como editor/admin)
  async crear(datos) {
    const payload = {
      title:   datos.titulo,
      content: datos.contenido,
      excerpt: datos.extracto,
      status:  datos.estado || 'draft',
      featured_media: datos.imagen_id || 0,
    };

    // Agregar campos personalizados
    if (datos.subtitulo) payload.subtitulo = datos.subtitulo;
    if (datos.video_url) payload.video_url = datos.video_url;
    if (datos.galeria_ids) payload.galeria = datos.galeria_ids.join(',');

    // Agregar categorías
    if (datos.categorias && datos.categorias.length > 0) {
      payload.categories = datos.categorias;
    }

    // Agregar etiquetas
    if (datos.etiquetas && datos.etiquetas.length > 0) {
      payload.tags = datos.etiquetas;
    }

    const respuesta = await fetch(`${API_WP}/articulos`, {
      method:  'POST',
      headers: headersAuth(),
      body:    JSON.stringify(payload),
    });

    return procesarRespuesta(respuesta);
  },

  // Actualiza un artículo existente
  async actualizar(id, datos) {
    const payload = {};

    if (datos.titulo)    payload.title   = datos.titulo;
    if (datos.contenido) payload.content = datos.contenido;
    if (datos.extracto)  payload.excerpt = datos.extracto;
    if (datos.estado)    payload.status  = datos.estado;
    if (datos.imagen_id !== undefined) payload.featured_media = datos.imagen_id;

    // Campos personalizados
    if (datos.subtitulo) payload.subtitulo = datos.subtitulo;
    if (datos.video_url) payload.video_url = datos.video_url;
    if (datos.galeria_ids) payload.galeria = datos.galeria_ids.join(',');

    if (datos.categorias) payload.categories = datos.categorias;
    if (datos.etiquetas)  payload.tags = datos.etiquetas;

    const respuesta = await fetch(`${API_WP}/articulos/${id}`, {
      method:  'PUT',
      headers: headersAuth(),
      body:    JSON.stringify(payload),
    });

    return procesarRespuesta(respuesta);
  },

  // Elimina un artículo (lo envía a papelera)
  async eliminar(id, fuerza = false) {
    const respuesta = await fetch(`${API_WP}/articulos/${id}?force=${fuerza}`, {
      method:  'DELETE',
      headers: headersAuth(),
    });

    return procesarRespuesta(respuesta);
  },

  // Lista todos los artículos incluyendo borradores (para el panel admin)
  async listarTodos({ pagina = 1, cantidad = 20, estado = 'any' } = {}) {
    const params = new URLSearchParams({
      page:     pagina,
      per_page: cantidad,
      status:   estado,
      _embed:   'true',
    });

    const respuesta = await fetch(`${API_WP}/articulos?${params}`, {
      headers: headersAuth(),
    });

    if (!respuesta.ok) return { items: [], total: 0, paginas: 1 };

    const items = await respuesta.json().catch(() => []);
    return {
      items:   items.map(normalizarArticulo),
      total:   parseInt(respuesta.headers.get('X-WP-Total') || '0'),
      paginas: parseInt(respuesta.headers.get('X-WP-TotalPages') || '1'),
    };
  },
};

// ─── MULTIMEDIA (Imágenes) ───────────────────────────────────────────────────

export const multimedia = {

  // Lista todas las imágenes
  async listar({ pagina = 1, cantidad = 30 } = {}) {
    const params = new URLSearchParams({
      page:     pagina,
      per_page: cantidad,
      media_type: 'image',
    });

    const respuesta = await fetch(`${API_WP}/media?${params}`, {
      headers: headersAuth(),
    });

    if (!respuesta.ok) return { items: [], total: 0, paginas: 1 };

    const items = await respuesta.json().catch(() => []);
    return {
      items,
      total:   parseInt(respuesta.headers.get('X-WP-Total') || '0'),
      paginas: parseInt(respuesta.headers.get('X-WP-TotalPages') || '1'),
    };
  },

  // Obtiene una imagen por ID
  async porId(id) {
    const respuesta = await fetch(`${API_WP}/media/${id}`, {
      headers: headersAuth(),
    });
    return procesarRespuesta(respuesta);
  },

  // Sube una nueva imagen (recibe un File object)
  async subir(archivo, titulo = '') {
    const formData = new FormData();
    formData.append('file', archivo);
    if (titulo) formData.append('title', titulo);

    const respuesta = await fetch(`${API_WP}/media`, {
      method:  'POST',
      headers: {
        'Authorization': `Bearer ${obtenerToken()}`,
      },
      body: formData,
    });

    return procesarRespuesta(respuesta);
  },

  // Actualiza metadatos de una imagen
  async actualizar(id, datos) {
    const respuesta = await fetch(`${API_WP}/media/${id}`, {
      method:  'PUT',
      headers: headersAuth(),
      body:    JSON.stringify(datos),
    });

    return procesarRespuesta(respuesta);
  },

  // Elimina una imagen
  async eliminar(id, fuerza = true) {
    const respuesta = await fetch(`${API_WP}/media/${id}?force=${fuerza}`, {
      method:  'DELETE',
      headers: headersAuth(),
    });

    return procesarRespuesta(respuesta);
  },
};

// ─── BANNERS (carrusel de la página principal) ────────────────────────────────

export const banners = {
  // Lista banners publicados
  async listar() {
    const respuesta = await fetch(`${API_WP}/banners?per_page=10&status=publish`);
    if (!respuesta.ok) return [];
    return respuesta.json().catch(() => []);
  },

  // Lista todos los banners incluyendo borradores (para admin)
  async listarTodos({ pagina = 1, cantidad = 20, estado = 'any' } = {}) {
    const params = new URLSearchParams({
      page:     pagina,
      per_page: cantidad,
      status:   estado,
      _embed:   'true',
    });

    const respuesta = await fetch(`${API_WP}/banners?${params}`, {
      headers: headersAuth(),
    });

    if (!respuesta.ok) return { items: [], total: 0, paginas: 1 };

    const items = await respuesta.json().catch(() => []);
    return {
      items,
      total:   parseInt(respuesta.headers.get('X-WP-Total') || '0'),
      paginas: parseInt(respuesta.headers.get('X-WP-TotalPages') || '1'),
    };
  },

  // Obtiene un banner por ID
  async porId(id) {
    const respuesta = await fetch(`${API_WP}/banners/${id}`, {
      headers: headersAuth(),
    });
    return procesarRespuesta(respuesta);
  },

  // Crea un nuevo banner
  async crear(datos) {
    const payload = {
      title:   datos.titulo,
      status:  datos.estado || 'draft',
      featured_media: datos.imagen_id || 0,
    };

    if (datos.url) payload.banner_url = datos.url;
    if (datos.orden) payload.banner_orden = datos.orden;

    const respuesta = await fetch(`${API_WP}/banners`, {
      method:  'POST',
      headers: headersAuth(),
      body:    JSON.stringify(payload),
    });

    return procesarRespuesta(respuesta);
  },

  // Actualiza un banner
  async actualizar(id, datos) {
    const payload = {};

    if (datos.titulo) payload.title = datos.titulo;
    if (datos.estado) payload.status = datos.estado;
    if (datos.imagen_id !== undefined) payload.featured_media = datos.imagen_id;
    if (datos.url) payload.banner_url = datos.url;
    if (datos.orden !== undefined) payload.banner_orden = datos.orden;

    const respuesta = await fetch(`${API_WP}/banners/${id}`, {
      method:  'PUT',
      headers: headersAuth(),
      body:    JSON.stringify(payload),
    });

    return procesarRespuesta(respuesta);
  },

  // Elimina un banner
  async eliminar(id, fuerza = false) {
    const respuesta = await fetch(`${API_WP}/banners/${id}?force=${fuerza}`, {
      method:  'DELETE',
      headers: headersAuth(),
    });

    return procesarRespuesta(respuesta);
  },
};

// ─── CATEGORÍAS ──────────────────────────────────────────────────────────────

export const categorias = {
  async listar() {
    const respuesta = await fetch(`${API_WP}/categories?per_page=50`);
    return procesarRespuesta(respuesta);
  },
};

// ─── COMENTARIOS ─────────────────────────────────────────────────────────────

export const comentarios = {

  // Obtiene los comentarios de un artículo
  async porArticulo(articuloId, pagina = 1) {
    const url = `${API_WP}/comments?post=${articuloId}&page=${pagina}&per_page=20&status=approve`;
    const respuesta = await fetch(url);
    const datos = await procesarRespuesta(respuesta);
    return {
      items: datos,
      total: parseInt(respuesta.headers.get('X-WP-Total') || '0'),
    };
  },

  // Publica un nuevo comentario (requiere estar logueado)
  async crear(articuloId, contenido) {
    const respuesta = await fetch(`${API_WP}/comments`, {
      method:  'POST',
      headers: headersAuth(),
      body:    JSON.stringify({ post: articuloId, content: contenido }),
    });
    return procesarRespuesta(respuesta);
  },

  // Edita un comentario existente (solo el autor puede)
  async editar(comentarioId, contenido) {
    const respuesta = await fetch(`${API_WP}/comments/${comentarioId}`, {
      method:  'PUT',
      headers: headersAuth(),
      body:    JSON.stringify({ content: contenido }),
    });
    return procesarRespuesta(respuesta);
  },

  // Elimina un comentario
  async eliminar(comentarioId) {
    const respuesta = await fetch(`${API_WP}/comments/${comentarioId}?force=true`, {
      method:  'DELETE',
      headers: headersAuth(),
    });
    return procesarRespuesta(respuesta);
  },
};

// ─── AUTENTICACIÓN DE USUARIOS ───────────────────────────────────────────────

export const auth = {

  // Inicia sesión y guarda el token en el navegador
  async login(email, password) {
    const respuesta = await fetch(`${URL_WORDPRESS}/wp-json/jwt-auth/v1/token`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ username: email, password }),
    });

    const datos = await procesarRespuesta(respuesta);

    // Si el login fue exitoso, guardamos el token
    if (datos.token) {
      localStorage.setItem('muchacha_token', datos.token);
      
      // Obtener el perfil completo del usuario para tener el rol correcto
      try {
        const perfilResponse = await fetch(`${API_MUCHACHA}/perfil`, {
          headers: { 'Authorization': `Bearer ${datos.token}` }
        });
        
        if (perfilResponse.ok) {
          const perfil = await perfilResponse.json();
          localStorage.setItem('muchacha_usuario', JSON.stringify({
            id:     perfil.id || datos.user_id,
            nombre: perfil.nombre || datos.user_display_name,
            email:  perfil.email || datos.user_email,
            rol:    perfil.rol || '', // El rol viene de /perfil
          }));
        } else {
          // Fallback si /perfil no funciona
          localStorage.setItem('muchacha_usuario', JSON.stringify({
            id:     datos.user_id,
            nombre: datos.user_display_name,
            email:  datos.user_email,
            rol:    datos.user_roles?.[0] || datos.rol || '',
          }));
        }
      } catch (err) {
        console.error('Error obteniendo perfil:', err);
        // Fallback si hay error
        localStorage.setItem('muchacha_usuario', JSON.stringify({
          id:     datos.user_id,
          nombre: datos.user_display_name,
          email:  datos.user_email,
          rol:    datos.user_roles?.[0] || datos.rol || '',
        }));
      }
    }

    return datos;
  },

  // Registra un nuevo usuario
  async registrar(datosUsuario) {
    const respuesta = await fetch(`${API_MUCHACHA}/registro`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(datosUsuario),
    });
    return procesarRespuesta(respuesta);
  },

  // Obtiene el perfil del usuario logueado
  async perfil() {
    const respuesta = await fetch(`${API_MUCHACHA}/perfil`, {
      headers: headersAuth(),
    });
    return procesarRespuesta(respuesta);
  },

  // Cierra sesión borrando los datos guardados
  logout() {
    localStorage.removeItem('muchacha_token');
    localStorage.removeItem('muchacha_usuario');
  },

  // Devuelve el usuario guardado en el navegador (o null si no hay sesión)
  getUser() {
    const datos = localStorage.getItem('muchacha_usuario');
    return datos ? JSON.parse(datos) : null;
  },

  // Comprueba si hay un usuario logueado
  isLoggedIn() {
    return obtenerToken() !== null;
  },

  // Comprueba si el usuario puede crear o editar artículos
  puedeEditar() {
    const usuario = this.getUser();
    return usuario?.rol === 'administrator' || usuario?.rol === 'editor';
  },
};

// ─── NEWSLETTER ───────────────────────────────────────────────────────────────

export const newsletter = {

  // Suscribe un email al newsletter
  async suscribir(email, nombre = '') {
    const respuesta = await fetch(`${API_MUCHACHA}/newsletter/suscribir`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, nombre }),
    });
    return procesarRespuesta(respuesta);
  },

  // Envía el newsletter manualmente (solo administradores)
  async enviarManual(articuloId, evento, asunto) {
    const respuesta = await fetch(`${API_MUCHACHA}/newsletter/enviar`, {
      method:  'POST',
      headers: headersAuth(),
      body:    JSON.stringify({ articulo_id: articuloId, evento, asunto }),
    });
    return procesarRespuesta(respuesta);
  },
};
