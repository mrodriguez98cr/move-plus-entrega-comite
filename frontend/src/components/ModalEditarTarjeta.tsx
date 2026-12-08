import React, { useState, useEffect } from 'react';
import ImageUploader from './ImageUploader';

interface Tarjeta {
  id?: number;
  titulo: string;
  descripcion: string;
  imagen: string;
  contenido_completo?: string;
  imagenes_adicionales?: string[];
  videos?: string[];
  archivos?: string[];
}

interface ModalEditarTarjetaProps {
  isOpen: boolean;
  onClose: () => void;
  tarjeta: Tarjeta | null;
  onGuardar: (tarjeta: Tarjeta) => Promise<void>;
}

export default function ModalEditarTarjeta({
  isOpen,
  onClose,
  tarjeta,
  onGuardar,
}: ModalEditarTarjetaProps) {
  const [formData, setFormData] = useState<Tarjeta>({
    titulo: '',
    descripcion: '',
    imagen: '',
    contenido_completo: '',
    imagenes_adicionales: [],
    videos: [],
    archivos: [],
  });

  const [nuevaImagenUrl, setNuevaImagenUrl] = useState('');
  const [nuevoVideoUrl, setNuevoVideoUrl] = useState('');
  const [nuevoArchivoUrl, setNuevoArchivoUrl] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (tarjeta) {
      setFormData({
        ...tarjeta,
        imagenes_adicionales: tarjeta.imagenes_adicionales || [],
        videos: tarjeta.videos || [],
        archivos: tarjeta.archivos || [],
      });
    } else {
      setFormData({
        titulo: '',
        descripcion: '',
        imagen: '',
        contenido_completo: '',
        imagenes_adicionales: [],
        videos: [],
        archivos: [],
      });
    }
  }, [tarjeta, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAgregarImagen = () => {
    if (nuevaImagenUrl.trim()) {
      setFormData(prev => ({
        ...prev,
        imagenes_adicionales: [...(prev.imagenes_adicionales || []), nuevaImagenUrl.trim()]
      }));
      setNuevaImagenUrl('');
    }
  };

  const handleEliminarImagen = (index: number) => {
    setFormData(prev => ({
      ...prev,
      imagenes_adicionales: prev.imagenes_adicionales?.filter((_, i) => i !== index) || []
    }));
  };

  const handleAgregarVideo = () => {
    if (nuevoVideoUrl.trim()) {
      setFormData(prev => ({
        ...prev,
        videos: [...(prev.videos || []), nuevoVideoUrl.trim()]
      }));
      setNuevoVideoUrl('');
    }
  };

  const handleEliminarVideo = (index: number) => {
    setFormData(prev => ({
      ...prev,
      videos: prev.videos?.filter((_, i) => i !== index) || []
    }));
  };

  const handleAgregarArchivo = () => {
    if (nuevoArchivoUrl.trim()) {
      setFormData(prev => ({
        ...prev,
        archivos: [...(prev.archivos || []), nuevoArchivoUrl.trim()]
      }));
      setNuevoArchivoUrl('');
    }
  };

  const handleEliminarArchivo = (index: number) => {
    setFormData(prev => ({
      ...prev,
      archivos: prev.archivos?.filter((_, i) => i !== index) || []
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGuardando(true);
      await onGuardar(formData);
    } catch (error) {
      console.error('Error al guardar:', error);
    } finally {
      setGuardando(false);
    }
  };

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
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center z-10">
          <h2 className="text-xl sm:text-2xl font-bold text-[#081E48]">
            {tarjeta ? 'Editar Tarjeta' : 'Nueva Tarjeta'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            ×
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-6">
          {/* Sección: Información Básica */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#081E48] border-b pb-2">
              📋 Información Básica (se muestra en la tarjeta)
            </h3>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Título *
              </label>
              <input
                type="text"
                name="titulo"
                value={formData.titulo}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Descripción Corta *
              </label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Imagen principal *
              </label>
              <input
                type="url"
                name="imagen"
                value={formData.imagen}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
                required
              />
              <div className="mt-2">
                <ImageUploader label="Subir desde el equipo" onUploaded={(url) => setFormData(prev => ({ ...prev, imagen: url }))} />
              </div>
              {formData.imagen && (
                <img src={formData.imagen} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded" />
              )}
            </div>
          </div>

          {/* Sección: Contenido del Modal */}
          <div className="space-y-4 border-t pt-6">
            <h3 className="text-lg font-semibold text-[#081E48] border-b pb-2">
              📄 Contenido Adicional (solo se muestra en el modal)
            </h3>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Contenido Completo
              </label>
              <textarea
                name="contenido_completo"
                value={formData.contenido_completo || ''}
                onChange={handleChange}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
                placeholder="Texto detallado que se mostrará en el modal..."
              />
            </div>

            {/* Imágenes Adicionales */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Imágenes Adicionales
              </label>
              <div className="flex flex-col sm:flex-row gap-2 mb-2">
                <input
                  type="url"
                  value={nuevaImagenUrl}
                  onChange={(e) => setNuevaImagenUrl(e.target.value)}
                  placeholder="URL de la imagen"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
                />
                <button
                  type="button"
                  onClick={handleAgregarImagen}
                  className="bg-[#009EE2] text-white px-4 py-2 rounded-md hover:bg-[#0088cc]"
                >
                  + Agregar
                </button>
              </div>
              <ImageUploader label="Subir imagen adicional" onUploaded={(url) => setFormData(prev => ({ ...prev, imagenes_adicionales: [...(prev.imagenes_adicionales || []), url] }))} />
              {formData.imagenes_adicionales && formData.imagenes_adicionales.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                  {formData.imagenes_adicionales.map((img, i) => (
                    <div key={i} className="relative">
                      <img src={img} alt={`Imagen ${i + 1}`} className="w-full h-24 object-cover rounded" />
                      <button
                        type="button"
                        onClick={() => handleEliminarImagen(i)}
                        className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full text-xs"
                      >
                        ✖
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Videos */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Videos
              </label>
              <div className="flex flex-col sm:flex-row gap-2 mb-2">
                <input
                  type="url"
                  value={nuevoVideoUrl}
                  onChange={(e) => setNuevoVideoUrl(e.target.value)}
                  placeholder="URL del video"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
                />
                <button
                  type="button"
                  onClick={handleAgregarVideo}
                  className="bg-[#009EE2] text-white px-4 py-2 rounded-md hover:bg-[#0088cc]"
                >
                  + Agregar
                </button>
              </div>
              {formData.videos && formData.videos.length > 0 && (
                <ul className="space-y-1">
                  {formData.videos.map((video, i) => (
                    <li key={i} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                      <span className="flex-1 text-sm text-gray-700 truncate">{video}</span>
                      <button
                        type="button"
                        onClick={() => handleEliminarVideo(i)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                      >
                        ✖
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Archivos */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Archivos Descargables
              </label>
              <div className="flex flex-col sm:flex-row gap-2 mb-2">
                <input
                  type="url"
                  value={nuevoArchivoUrl}
                  onChange={(e) => setNuevoArchivoUrl(e.target.value)}
                  placeholder="URL del archivo"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
                />
                <button
                  type="button"
                  onClick={handleAgregarArchivo}
                  className="bg-[#009EE2] text-white px-4 py-2 rounded-md hover:bg-[#0088cc]"
                >
                  + Agregar
                </button>
              </div>
              {formData.archivos && formData.archivos.length > 0 && (
                <ul className="space-y-1">
                  {formData.archivos.map((archivo, i) => (
                    <li key={i} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                      <span className="flex-1 text-sm text-gray-700 truncate">{archivo}</span>
                      <button
                        type="button"
                        onClick={() => handleEliminarArchivo(i)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                      >
                        ✖
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Botones */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={guardando}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="flex-1 px-4 py-2 bg-[#AA0000] text-white rounded-md hover:bg-[#880000] transition-colors disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
