// src/components/admin/ArticlesManager.jsx
// Componente para listar, crear, editar y eliminar artículos

import { useState, useEffect } from 'react';
import { articulos } from '../../services/wordpressApi';
import ArticleForm from './ArticleForm';
import './ArticlesManager.css';

export default function ArticlesManager() {
  const [listaArticulos, setListaArticulos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [articuloEditando, setArticuloEditando] = useState(null);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [filtroEstado, setFiltroEstado] = useState('any');

  // Cargar artículos
  useEffect(() => {
    cargarArticulos();
  }, [pagina, filtroEstado]);

  async function cargarArticulos() {
    setCargando(true);
    setError('');
    try {
      const response = await articulos.listarTodos({ 
        pagina, 
        cantidad: 10,
        estado: filtroEstado
      });
      setListaArticulos(response.items);
      setTotalPaginas(response.paginas);
    } catch (err) {
      setError('Error al cargar artículos: ' + err.message);
    } finally {
      setCargando(false);
    }
  }

  async function eliminarArticulo(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este artículo?')) return;

    try {
      await articulos.eliminar(id);
      setListaArticulos(listaArticulos.filter(a => a.id !== id));
    } catch (err) {
      setError('Error al eliminar: ' + err.message);
    }
  }

  function editarArticulo(articulo) {
    setArticuloEditando(articulo);
    setShowForm(true);
  }

  function nuevoArticulo() {
    setArticuloEditando(null);
    setShowForm(true);
  }

  function cerrarForm() {
    setShowForm(false);
    setArticuloEditando(null);
  }

  function alGuardar() {
    cerrarForm();
    cargarArticulos();
  }

  return (
    <div className="articles-manager">
      <div className="manager-header">
        <h2>Gestión de Artículos</h2>
        <button className="btn-nuevo" onClick={nuevoArticulo}>
          ➕ Nuevo Artículo
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Filtro de estado */}
      <div className="filtro-estado">
        <label>Estado:</label>
        <select value={filtroEstado} onChange={(e) => {
          setFiltroEstado(e.target.value);
          setPagina(1);
        }}>
          <option value="any">Todos</option>
          <option value="publish">Publicados</option>
          <option value="draft">Borradores</option>
          <option value="trash">Papelera</option>
        </select>
      </div>

      {/* Formulario */}
      {showForm && (
        <ArticleForm 
          articulo={articuloEditando}
          onSave={alGuardar}
          onCancel={cerrarForm}
        />
      )}

      {/* Lista de artículos */}
      {cargando ? (
        <p className="cargando">Cargando artículos...</p>
      ) : listaArticulos.length === 0 ? (
        <p className="vacio">No hay artículos</p>
      ) : (
        <>
          <div className="articles-list">
            {listaArticulos.map(articulo => (
              <div key={articulo.id} className="article-item">
                <div className="article-info">
                  <h3>{articulo.titulo}</h3>
                  <p className="article-meta">
                    <span className={`estado estado-${articulo.estado || 'publish'}`}>
                      {articulo.estado === 'draft' ? 'Borrador' : 'Publicado'}
                    </span>
                    <span className="fecha">{articulo.fecha}</span>
                  </p>
                </div>
                <div className="article-actions">
                  <button className="btn-editar" onClick={() => editarArticulo(articulo)}>
                     Editar
                  </button>
                  <button className="btn-eliminar" onClick={() => eliminarArticulo(articulo.id)}>
                     Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Paginación */}
          {totalPaginas > 1 && (
            <div className="paginacion">
              <button 
                disabled={pagina === 1}
                onClick={() => setPagina(1)}
              >
                Primera
              </button>
              <button 
                disabled={pagina === 1}
                onClick={() => setPagina(pagina - 1)}
              >
                ← Anterior
              </button>
              <span>Página {pagina} de {totalPaginas}</span>
              <button 
                disabled={pagina === totalPaginas}
                onClick={() => setPagina(pagina + 1)}
              >
                Siguiente →
              </button>
              <button 
                disabled={pagina === totalPaginas}
                onClick={() => setPagina(totalPaginas)}
              >
                Última
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
