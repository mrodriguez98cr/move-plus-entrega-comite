import React, { useState, useContext, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { TemasContext } from "../context/TemasContext";
import { useNavigate, useParams } from "react-router-dom";
import IndiceFlotanteTemas from "../components/IndiceFlotanteTemas";
import ImageUploader from "../components/ImageUploader";
import Swal from "sweetalert2";

export default function EditarTema() {
  const { id } = useParams<{ id: string }>();
  const context = useContext(TemasContext);
  const navigate = useNavigate();

  if (!context) return null;
  const { temas, editarTema } = context;

  const tema = temas.find((t) => t.id === Number(id));
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [imagen, setImagen] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (tema) {
      setTitulo(tema.titulo);
      setDescripcion(tema.descripcion);
      setImagen(tema.imagen);
    }
  }, [tema]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      setGuardando(true);
      
      const temaActualizado = await editarTema(Number(id), { 
        titulo, 
        descripcion, 
        imagen
      });
      
      await Swal.fire({ icon: 'success', title: 'Tema actualizado', confirmButtonColor: '#aa0000' });
      navigate(`/temas/${temaActualizado.ruta}`);
    } catch (error: any) {
      console.error("Error al actualizar tema:", error);
      await Swal.fire({
        icon: 'error',
        title: 'No se pudo actualizar',
        text: error.message || 'Error desconocido',
        confirmButtonColor: '#aa0000',
      });
    } finally {
      setGuardando(false);
    }
  };

  if (!tema)
    return (
      <div className="min-h-screen flex flex-col bg-gray-100">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <p className="text-xl text-gray-600 mb-4">⚠️ Tema no encontrado</p>
            <button
              onClick={() => navigate("/temas")}
              className="bg-[#009EE2] text-white px-6 py-2 rounded-lg hover:bg-[#007bbf]"
            >
              Volver a Módulos de Aprendizaje
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Header />
      <main className="flex-grow w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-xl sm:text-2xl font-bold text-[#081E48] mb-5 sm:mb-6">
          ✏️ Editar Módulo de Aprendizaje
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-4 sm:p-6 rounded-lg shadow">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título *
            </label>
            <input
              type="text"
              placeholder="Título del tema"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
              required
              disabled={guardando}
            />
            <p className="text-xs text-gray-500 mt-1">
              Cambiar el título no modifica el enlace privado del tema.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción *
            </label>
            <textarea
              placeholder="Descripción del tema"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2] min-h-[100px]"
              required
              disabled={guardando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Imagen principal
            </label>
            <input
              type="text"
              placeholder="https://ejemplo.com/imagen.jpg"
              value={imagen}
              onChange={(e) => setImagen(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
              disabled={guardando}
            />
            <div className="mt-2">
              <ImageUploader label="Subir desde el equipo" onUploaded={setImagen} />
            </div>
            {imagen && (
              <div className="mt-2">
                <p className="text-xs text-gray-500 mb-1">Vista previa:</p>
                <img
                  src={imagen}
                  alt="Preview"
                  className="w-32 h-32 object-cover rounded-lg border"
                  onError={(e) => {
                    e.currentTarget.src = "https://via.placeholder.com/150?text=Error";
                  }}
                />
              </div>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Nota:</strong> El enlace privado del tema se conserva aunque cambies el título.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(`/temas/${tema.ruta}`)}
              className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={guardando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-[#aa0000] text-white px-6 py-2 rounded-lg hover:bg-[#555555] transition-colors disabled:bg-gray-400"
              disabled={guardando}
            >
              {guardando ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>

        {/* Información adicional del tema */}
        <div className="mt-6 bg-white p-4 sm:p-6 rounded-lg shadow">
          <h2 className="font-semibold text-lg mb-3 text-gray-800">
            📊 Información del Tema
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-600">ID:</span>
              <span className="font-mono">{tema.id}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-600">Enlace:</span>
              <span className="font-mono">Privado</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-600">Tarjetas:</span>
              <span>{tema.tarjetas?.length || 0}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-600">Fotos:</span>
              <span>{tema.galeria?.fotos?.length || 0}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-600">Videos:</span>
              <span>{tema.galeria?.videos?.length || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Archivos:</span>
              <span>{tema.galeria?.archivos?.length || 0}</span>
            </div>
          </div>
        </div>
      </main>
      <IndiceFlotanteTemas />
      <Footer />
    </div>
  );
}
