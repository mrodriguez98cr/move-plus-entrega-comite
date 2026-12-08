import { useState } from "react";
import { GaleriaSeccionProps } from "../types";
import {
  validarURLVideo,
  obtenerNombreArchivo,
  obtenerExtension,
} from "../validators";
import { convertirAEmbed } from "../videoHelpers";

export default function GaleriaSeccion({
  titulo,
  tipo,
  items = [],
  mensajeVacio = "No hay contenido agregado.",
}: GaleriaSeccionProps) {
  const [imagenesConError, setImagenesConError] = useState<Set<number>>(new Set());
  const [imagenAbierta, setImagenAbierta] = useState<string | null>(null);

  const handleImageError = (index: number) => {
    setImagenesConError((prev) => new Set(prev).add(index));
  };

  const renderContenido = () => {
    if (!items || items.length === 0) {
      return (
        <p className="text-gray-500 text-center py-8">
          {mensajeVacio || "No hay contenido disponible"}
        </p>
      );
    }

    // ✅ FILTRAR valores nulos o vacíos
    const itemsValidos = items.filter(
      item => item && typeof item === "string" && item.trim() !== ""
    );

    if (itemsValidos.length === 0) {
      return (
        <p className="text-gray-500 text-center py-8">
          {mensajeVacio || "No hay contenido disponible"}
        </p>
      );
    }

    switch (tipo) {
      case "fotos":
        return (
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {itemsValidos.map((foto, index) => (
              <div
                key={index}
                className="relative group overflow-hidden rounded-lg shadow-md cursor-pointer"
                onClick={() => setImagenAbierta(foto)}
              >
                {imagenesConError.has(index) ? (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500 text-sm">
                    Error al cargar imagen
                  </div>
                ) : (
                  <img
                    src={foto}
                    alt={`Foto ${index + 1} de ${titulo}`}
                    className="w-full h-44 sm:h-48 object-cover transition-transform group-hover:scale-105"
                    loading="lazy"
                    onError={() => handleImageError(index)}
                  />
                )}
              </div>
            ))}
          </div>
        );

      case "videos":
        return (
          <div className="space-y-4">
            {itemsValidos.map((video, index) => {
              const validacion = validarURLVideo(video);
              const embed = convertirAEmbed(video);

              return (
                <div
                  key={index}
                  className="aspect-video bg-gray-100 rounded-lg overflow-hidden shadow-md"
                >
                  {validacion.isValid ? (
                    <iframe
                      src={embed}
                      className="w-full h-full"
                      allowFullScreen
                      title={`Video ${index + 1} de ${titulo}`}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                      ⚠️ {validacion.error}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );

      case "archivos":
        return (
          <div className="space-y-2">
            {itemsValidos.map((archivo, index) => {
              const nombreArchivo = obtenerNombreArchivo(archivo);
              const extension = obtenerExtension(nombreArchivo);

              return (
                <a
                  key={index}
                  href={archivo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-white hover:bg-gray-50 rounded-lg border border-gray-200 transition-colors"
                >
                  <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded text-xs font-semibold uppercase">
                    {extension}
                  </span>
                  <span className="flex-1 truncate text-blue-600 text-sm">
                    {nombreArchivo}
                  </span>
                  <span className="text-gray-400 text-lg">↗</span>
                </a>
              );
            })}
          </div>
        );

      default:
        return null;
    }
  }; // ✅ Cerrar función renderContenido

  return (
    <section>
      <h2 className="text-xl font-semibold text-[#081E48] mb-4">
        {titulo}
      </h2>
      {renderContenido()}

      {/* Modal para imagen ampliada */}
      {imagenAbierta && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
          onClick={() => setImagenAbierta(null)}
        >
          <div className="relative max-w-7xl max-h-full">
            <button
              onClick={() => setImagenAbierta(null)}
              className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-75 transition-colors text-2xl"
            >
              ×
            </button>
            <img
              src={imagenAbierta}
              alt="Imagen ampliada"
              className="max-w-full max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </section>
  );
} // ✅ Cerrar componente
