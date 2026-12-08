import Header from "../components/Header";
import Footer from "../components/Footer";
import ChatButton from "../components/ChatButton";
import TipoAprendizajeCard from "../components/TipoAprendizajeCard";
import React, { useState, useContext } from "react";
import { Link } from "react-router-dom";
import IndiceFlotanteTemas from "../components/IndiceFlotanteTemas";
import { TemasContext } from "../context/TemasContext";
import { AuthContext } from "../context/AuthContext";
import Swal from "sweetalert2";

export default function TemasNuevos() {
  const [filtro, setFiltro] = useState("");
  const context = useContext(TemasContext);
  const authContext = useContext(AuthContext);

  if (!context) return null;
  const { temas, eliminarTema, ordenarTemas, cargando } = context;
  
  const isAuthenticated = authContext?.isAuthenticated || false;

  const handleEliminar = async (id: number) => {
    const result = await Swal.fire({
      title: '¿Eliminar módulo?',
      text: 'Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
    });
    if (!result.isConfirmed) return;
    try {
      await eliminarTema(id);
      alert("🗑️ Módulos de Aprendizaje eliminado con éxito");
    } catch (err) {
      console.error(err);
      alert("❌ Error al eliminar el Módulos de Aprendizaje");
    }
  };

  const moverTema = async (id: number, direccion: -1 | 1) => {
    const indice = temas.findIndex((tema) => tema.id === id);
    const destino = indice + direccion;
    if (indice < 0 || destino < 0 || destino >= temas.length) return;
    const ids = temas.map((tema) => tema.id);
    [ids[indice], ids[destino]] = [ids[destino], ids[indice]];
    try {
      await ordenarTemas(ids);
    } catch (error) {
      console.error(error);
      alert('No se pudo guardar el orden de los módulos.');
    }
  };

  const resultados = temas.filter((t) =>
    t.titulo.toLowerCase().includes(filtro.toLowerCase())
  );

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#009EE2] mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Cargando Módulos de Aprendizaje...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Header />

      <main className="flex-grow">
        <h1 className="text-3xl text-center font-bold mt-10 mb-6 text-[#081e48]">
          Módulos de Aprendizaje
        </h1>

        {/* 🔍 Buscador */}
        <div className="max-w-md mx-auto mb-8 mt-6 px-4">
          <input
            type="text"
            placeholder="🔍 Buscar tema..."
            className="w-full px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
          {filtro && (
            <p className="text-sm text-gray-600 mt-2 text-center">
              {resultados.length} resultado{resultados.length !== 1 ? 's' : ''} encontrado{resultados.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* ➕ Crear tema - Solo visible si está autenticado */}
        {isAuthenticated && (
          <div className="text-center mb-6">
            <Link
              to="/crear-tema"
              className="inline-flex items-center gap-2 bg-[#aa0000] text-white px-6 py-2 rounded-lg hover:bg-[#555555] transition-colors"
            >
              <span className="text-xl">+</span>
              <span>Crear Nuevo Módulo</span>
            </Link>
          </div>
        )}

        {/* Tarjetas */}
        <div className="max-w-6xl mx-auto mt-8 sm:mt-10 px-4 sm:px-6 pb-10">
          {resultados.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📚</div>
              <p className="text-xl text-gray-600 mb-2">
                {filtro ? "No se encontraron temas" : "No hay temas disponibles"}
              </p>
              <p className="text-gray-500 mb-6">
                {filtro ? "Intenta con otro término de búsqueda" : isAuthenticated ? "Comienza creando tu primer tema" : "No hay temas para mostrar"}
              </p>
              {!filtro && isAuthenticated && (
                <Link
                  to="/crear-tema"
                  className="inline-block bg-[#009EE2] text-white px-6 py-2 rounded-lg hover:bg-[#007bbf] transition-colors"
                >
                  Crear Primer Módulo
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {resultados.map((tema) => (
                <div key={tema.id} className="relative group">
                  <Link to={`/temas/${tema.ruta}`}>
                    <div className="transform transition-transform group-hover:scale-105">
                      <TipoAprendizajeCard
                        titulo={tema.titulo}
                        descripcion={tema.descripcion}
                        imagen={tema.imagen}
                      />
                    </div>
                  </Link>
                  
                  {/* Botones de editar/eliminar - Solo si está autenticado */}
                  {isAuthenticated && (
                    <div className="absolute top-2 right-2 flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.preventDefault(); moverTema(tema.id, -1); }}
                        disabled={temas.findIndex((item) => item.id === tema.id) === 0}
                        className="bg-[#081E48] text-white px-2 py-1 rounded text-sm disabled:opacity-40"
                        title="Subir módulo"
                      >
                        ↑
                      </button>
                      <button
                        onClick={(e) => { e.preventDefault(); moverTema(tema.id, 1); }}
                        disabled={temas.findIndex((item) => item.id === tema.id) === temas.length - 1}
                        className="bg-[#081E48] text-white px-2 py-1 rounded text-sm disabled:opacity-40"
                        title="Bajar módulo"
                      >
                        ↓
                      </button>
                      <Link
                        to={`/editar-tema/${tema.id}`}
                        className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 shadow-lg"
                        title="Editar Módulo"
                      >
                        ✏️
                      </Link>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleEliminar(tema.id);
                        }}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 shadow-lg"
                        title="Eliminar Módulo"
                      >
                        ✖️
                      </button>
                    </div>
                  )}
                  
                  {/* Badge de información */}
                  {false && <div className="absolute bottom-2 left-2 flex gap-1">
                    {false && tema.tarjetas && tema.tarjetas.length > 0 && (
                      <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                        {tema.tarjetas.length} 🃏
                      </span>
                    )}
                    {tema.galeria?.fotos && tema.galeria.fotos.length > 0 && (
                      <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                        {tema.galeria.fotos.length} 📷
                      </span>
                    )}
                    {false && tema.galeria?.videos && tema.galeria.videos.length > 0 && (
                      <span className="bg-purple-500 text-white text-xs px-2 py-1 rounded-full">
                        {tema.galeria.videos.length} 🎥
                      </span>
                    )}
                  </div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <IndiceFlotanteTemas />
      <ChatButton />
      <Footer />
    </div>
  );
}
