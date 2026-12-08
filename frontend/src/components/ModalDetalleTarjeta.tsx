import React, { useState } from 'react';
import { convertirAEmbed, detectarProveedor } from '../videoHelpers';

interface ModalDetalleTarjetaProps {
  isOpen: boolean;
  onClose: () => void;
  tarjeta: {
    titulo: string;
    descripcion: string;
    imagen?: string;
    contenido_completo?: string;
    imagenes_adicionales?: string[];
    videos?: string[];
    archivos?: string[];
  } | null;
}

export default function ModalDetalleTarjeta({ 
  isOpen, 
  onClose, 
  tarjeta 
}: ModalDetalleTarjetaProps) {
  const [imagenAmpliada, setImagenAmpliada] = useState<string | null>(null);
  if (!isOpen || !tarjeta) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 sm:p-6 flex justify-between items-center gap-3 z-10">
          <h2 className="text-xl sm:text-3xl font-bold text-[#081E48] break-words">
            {tarjeta.titulo}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-3xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors flex-shrink-0"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        {/* Contenido */}
        <div className="p-4 sm:p-8 space-y-6">
          {/* Descripción corta */}
          <div className="prose max-w-none">
            <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
              {tarjeta.descripcion}
            </p>
          </div>

          {/* Contenido completo */}
          {tarjeta.contenido_completo && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-semibold text-[#081E48] mb-3">
                Información Detallada
              </h3>
              <div className="prose max-w-none">
                <p className="text-gray-700 text-base leading-relaxed whitespace-pre-wrap">
                  {tarjeta.contenido_completo}
                </p>
              </div>
            </div>
          )}

          {/* Galería de imágenes adicionales */}
          {tarjeta.imagenes_adicionales && tarjeta.imagenes_adicionales.length > 0 && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-semibold text-[#081E48] mb-4">
                Galería de Imágenes
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {tarjeta.imagenes_adicionales.map((img, index) => (
                  <button
                    key={index} 
                    type="button"
                    onClick={() => setImagenAmpliada(img)}
                    className="rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                    title="Ver imagen ampliada"
                  >
                    <img
                      src={img}
                      alt={`Imagen ${index + 1}`}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Imagen+no+disponible';
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Videos */}
          {tarjeta.videos && tarjeta.videos.length > 0 && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-semibold text-[#081E48] mb-4">
                Videos
              </h3>
              <div className="space-y-4">
                {tarjeta.videos.map((video, index) => {
                  const proveedor = detectarProveedor(video);

                  return (
                    <div key={index} className="aspect-video bg-black rounded-lg overflow-hidden shadow-md">
                      {proveedor === 'youtube' || proveedor === 'vimeo' ? (
                        <iframe
                          src={convertirAEmbed(video)}
                          title={`Video ${index + 1} de ${tarjeta.titulo}`}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      ) : (
                        <video controls className="w-full h-full" src={video}>
                          Tu navegador no soporta el elemento de video.
                        </video>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Archivos descargables */}
          {tarjeta.archivos && tarjeta.archivos.length > 0 && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-semibold text-[#081E48] mb-4">
                Archivos Descargables
              </h3>
              <div className="space-y-2">
                {tarjeta.archivos.map((archivo, index) => {
                  const nombreArchivo = archivo.split('/').pop() || `Archivo ${index + 1}`;
                  return (
                    <a
                      key={index}
                      href={archivo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <svg 
                        className="w-6 h-6 text-[#AA0000]" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          strokeWidth={2} 
                          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
                        />
                      </svg>
                      <span className="text-gray-700 flex-1 min-w-0 break-words">{nombreArchivo}</span>
                      <svg 
                        className="w-5 h-5 text-gray-400" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          strokeWidth={2} 
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" 
                        />
                      </svg>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="bg-[#081E48] text-white px-6 py-2 rounded-md hover:bg-[#0a2557] transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
      {imagenAmpliada && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4" onClick={() => setImagenAmpliada(null)}>
          <img src={imagenAmpliada} alt="Imagen ampliada" className="max-h-full max-w-full rounded-lg object-contain" onClick={(event) => event.stopPropagation()} />
          <button type="button" onClick={() => setImagenAmpliada(null)} className="absolute right-5 top-4 text-4xl text-white" aria-label="Cerrar imagen">×</button>
        </div>
      )}
    </div>
  );
}
