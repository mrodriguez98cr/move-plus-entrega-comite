import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import IndiceFlotanteTemas from "../components/IndiceFlotanteTemas";
import { TemasContext } from "../context/TemasContext";
import ImageUploader from "../components/ImageUploader";
import Swal from "sweetalert2";

export default function CrearTema() {
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [imagen, setImagen] = useState("");
  const [guardando, setGuardando] = useState(false);
  
  const context = useContext(TemasContext);
  const navigate = useNavigate();

  if (!context) return null;
  const { agregarTema, temas } = context;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setGuardando(true);
      
      const temaCreado = await agregarTema({
        titulo,
        descripcion,
        imagen,
        introduccion: "",
        galeria: {
          fotos: [],
          videos: [],
          archivos: []
        }
      });

      await Swal.fire({
        icon: 'success',
        title: 'Módulo creado',
        text: 'El módulo de aprendizaje fue creado con éxito.',
        confirmButtonColor: '#aa0000',
      });
      navigate(`/temas/${temaCreado.ruta}`);
    } catch (error) {
      console.error("Error al crear Módulo de Aprendizaje:", error);
      await Swal.fire({
        icon: 'error',
        title: 'No se pudo guardar',
        text: 'Intenta nuevamente.',
        confirmButtonColor: '#aa0000',
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Header />
      <main className="flex-grow w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-xl sm:text-2xl font-bold text-[#081E48] mb-5 sm:mb-6">
          ➕ Crear Nuevo Módulo de Aprendizaje
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-4 sm:p-6 rounded-lg shadow">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título *
            </label>
            <input
              type="text"
              placeholder="Ej: Introducción a la Programación"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
              required
              disabled={guardando}
            />
            <p className="text-xs text-gray-500 mt-1">
              El enlace privado se genera automáticamente al guardar.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción *
            </label>
            <textarea
              placeholder="Describe brevemente el contenido del tema..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2] min-h-[100px]"
              required
              disabled={guardando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Imagen principal *
            </label>
            <input
              type="text"
              placeholder="https://ejemplo.com/imagen.jpg"
              value={imagen}
              onChange={(e) => setImagen(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
              required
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

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate("/temas")}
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
              {guardando ? "Guardando..." : "Guardar Módulo"}
            </button>
          </div>
        </form>

        {temas.length > 0 && (
          <div className="mt-8 bg-white p-6 rounded-lg shadow">
            <h2 className="font-semibold text-lg mb-3 text-gray-800">
              📘 Módulo de Aprendizaje existentes ({temas.length})
            </h2>
            <ul className="space-y-2 max-h-60 overflow-y-auto">
              {temas.map((t) => (
                <li key={t.id} className="border-b border-gray-200 py-2 hover:bg-gray-50 px-2 rounded">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">{t.titulo}</span>
                    <span className="text-xs text-gray-500">Enlace privado</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
      <IndiceFlotanteTemas />
      <Footer />
    </div>
  );
}
