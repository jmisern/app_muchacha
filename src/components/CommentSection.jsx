// src/components/CommentSection.jsx
// Sección de comentarios de un artículo
// Los usuarios logueados pueden comentar, editar y eliminar sus comentarios

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { comentarios as comentariosApi } from '../services/wordpressApi';
import { useAuth } from '../context/AuthContext';
import './CommentSection.css';

// Formatea la fecha en español
function formatearFecha(fecha) {
  return new Date(fecha).toLocaleDateString('es', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

export default function CommentSection({ articuloId }) {
  const { usuario, estaLogueado } = useAuth();

  const [listaComentarios, setListaComentarios] = useState([]);
  const [totalComentarios, setTotalComentarios] = useState(0);
  const [cargando, setCargando]                 = useState(true);
  const [nuevoTexto, setNuevoTexto]             = useState('');
  const [enviando, setEnviando]                 = useState(false);
  const [editandoId, setEditandoId]             = useState(null);
  const [textoEdicion, setTextoEdicion]         = useState('');
  const [error, setError]                       = useState('');

  // Cargar comentarios cuando se monta el componente
  useEffect(() => {
    if (!articuloId) return;

    setCargando(true);
    comentariosApi.porArticulo(articuloId)
      .then(datos => {
        setListaComentarios(datos.items);
        setTotalComentarios(datos.total);
      })
      .catch(err => console.error('Error cargando comentarios:', err))
      .finally(() => setCargando(false));
  }, [articuloId]);

  // Enviar un nuevo comentario
  async function enviarComentario(e) {
    e.preventDefault();
    if (!nuevoTexto.trim()) return;

    setEnviando(true);
    setError('');

    try {
      const comentarioNuevo = await comentariosApi.crear(articuloId, nuevoTexto.trim());
      // Agregar el nuevo comentario al principio de la lista
      setListaComentarios(lista => [comentarioNuevo, ...lista]);
      setTotalComentarios(total => total + 1);
      setNuevoTexto('');
    } catch (err) {
      setError(err.message || 'No se pudo enviar el comentario.');
    } finally {
      setEnviando(false);
    }
  }

  // Guardar los cambios de un comentario editado
  async function guardarEdicion(comentarioId) {
    if (!textoEdicion.trim()) return;

    try {
      const actualizado = await comentariosApi.editar(comentarioId, textoEdicion.trim());
      setListaComentarios(lista =>
        lista.map(c => c.id === comentarioId ? { ...c, content: actualizado.content } : c)
      );
      setEditandoId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  // Eliminar un comentario
  async function eliminarComentario(comentarioId) {
    if (!window.confirm('¿Eliminar este comentario?')) return;

    try {
      await comentariosApi.eliminar(comentarioId);
      setListaComentarios(lista => lista.filter(c => c.id !== comentarioId));
      setTotalComentarios(total => total - 1);
    } catch (err) {
      setError(err.message);
    }
  }

  // Empezar a editar un comentario
  function iniciarEdicion(comentario) {
    setEditandoId(comentario.id);
    // Quitar las etiquetas HTML del contenido para mostrar solo el texto
    setTextoEdicion(comentario.content?.rendered?.replace(/<[^>]+>/g, '') || '');
  }

  return (
    <section className="comment-section">
      <h3 className="comment-section__titulo">
        Comentarios <span className="comment-section__count">({totalComentarios})</span>
      </h3>

      {/* Formulario para nuevo comentario */}
      {estaLogueado ? (
        <form className="comment-form" onSubmit={enviarComentario}>

          {/* Avatar con la inicial del nombre */}
          <div className="comment-form__avatar">
            {usuario?.nombre?.[0]?.toUpperCase() || '?'}
          </div>

          <div className="comment-form__campo">
            <label htmlFor="nuevo-comentario" className="sr-only">Tu comentario</label>
            <textarea
              id="nuevo-comentario"
              className="comment-form__textarea"
              value={nuevoTexto}
              onChange={e => setNuevoTexto(e.target.value)}
              placeholder="Escribe tu comentario… ✨"
              rows={3}
              maxLength={1000}
              required
            />

            {error && <p className="comment-form__error" role="alert">{error}</p>}

            <div className="comment-form__actions">
              <span className="comment-form__chars">{nuevoTexto.length}/1000</span>
              <button type="submit" className="btn-primary" disabled={enviando || !nuevoTexto.trim()}>
                {enviando ? 'Enviando…' : 'Publicar'}
              </button>
            </div>
          </div>
        </form>

      ) : (
        // Si no está logueado, mostramos un mensaje para que inicie sesión
        <div className="comment-login-prompt">
          <Link to="/iniciar-sesion" className="btn-primary">Iniciar sesión</Link>
          <span> para comentar, o </span>
          <Link to="/registrarse" className="btn-primary">crear una cuenta</Link>
        </div>
      )}

      {/* Lista de comentarios */}
      {cargando ? (
        <p className="comment-section__loading">Cargando comentarios…</p>

      ) : listaComentarios.length === 0 ? (
        <p className="comment-section__empty">Sé la primera en comentar este artículo 💜</p>

      ) : (
        <ul className="comment-list">
          {listaComentarios.map(comentario => (
            <li key={comentario.id} className="comment-item">

              {/* Avatar */}
              <div className="comment-item__avatar">
                {comentario.author_name?.[0]?.toUpperCase() || '?'}
              </div>

              <div className="comment-item__body">
                {/* Nombre y fecha */}
                <div className="comment-item__meta">
                  <strong className="comment-item__autor">{comentario.author_name}</strong>
                  <time className="comment-item__fecha">{formatearFecha(comentario.date)}</time>
                </div>

                {/* Modo edición o modo lectura */}
                {editandoId === comentario.id ? (
                  <div className="comment-edit">
                    <textarea
                      className="comment-form__textarea"
                      value={textoEdicion}
                      onChange={e => setTextoEdicion(e.target.value)}
                      rows={2}
                    />
                    <div className="comment-edit__actions">
                      <button className="btn-primary btn-sm" onClick={() => guardarEdicion(comentario.id)}>
                        Guardar
                      </button>
                      <button className="btn-ghost btn-sm" onClick={() => setEditandoId(null)}>
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="comment-item__texto"
                    dangerouslySetInnerHTML={{ __html: comentario.content?.rendered || '' }}
                  />
                )}

                {/* Botones de editar/eliminar (solo para el autor o el admin) */}
                {usuario && (comentario.author === usuario.id || usuario.rol === 'administrator') && editandoId !== comentario.id && (
                  <div className="comment-item__acciones">
                    <button className="comment-btn" onClick={() => iniciarEdicion(comentario)}>
                      Editar
                    </button>
                    <button className="comment-btn comment-btn--danger" onClick={() => eliminarComentario(comentario.id)}>
                      Eliminar
                    </button>
                  </div>
                )}
              </div>

            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
