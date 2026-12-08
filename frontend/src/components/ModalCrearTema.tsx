import React, { useState } from 'react';
import ImageUploader from './ImageUploader';

interface ModalCrearTemaProps {
  isOpen: boolean;
  onClose: () => void;
  onGuardar: (tema: TemaFormData) => Promise<void>;
}

interface TemaFormData {
  titulo: string;
  descripcion: string;
  imagen: string;
  introduccion: string;
}

export default function ModalCrearTema({ 
  isOpen, 
  onClose, 
  onGuardar 
}: ModalCrearTemaProps) {
  const [formData, setFormData] = useState<TemaFormData>({
    titulo: '',
    descripcion: '',
    imagen: '',
    introduccion: '',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validaciones
    if (!formData.titulo.trim()) {
      setError('El título es requerido');
      return;
    }
    if (!formData.descripcion.trim()) {
      setError('La descripción es requerida');
      return;
    }
    if (!formData.imagen.trim()) {
      setError('La URL de la imagen es requerida');
      return;
    }

    try {
      setGuardando(true);
      await onGuardar(formData);
      
      // Limpiar formulario y cerrar
      setFormData({
        titulo: '',
        descripcion: '',
        imagen: '',
        introduccion: '',
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error al guardar el tema');
    } finally {
      setGuardando(false);
    }
  };

  const handleCerrar = () => {
    if (!guardando) {
      setFormData({
        titulo: '',
        descripcion: '',
        imagen: '',
        introduccion: '',
      });
      setError(null);
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleCerrar}
    >
      <div 
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-[#081E48]">
            Crear Nuevo Tema
          </h2>
          <button
            onClick={handleCerrar}
            disabled={guardando}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Título */}
          <div>
            <label htmlFor="titulo" className="block text-sm font-semibold text-gray-700 mb-1">
              Título *
            </label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              value={formData.titulo}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
              placeholder="Ej: Teorías del Aprendizaje"
              required
              disabled={guardando}
            />
          </div>

          {/* Descripción */}
          <div>
            <label htmlFor="descripcion" className="block text-sm font-semibold text-gray-700 mb-1">
              Descripción *
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
              placeholder="Descripción breve del tema..."
              required
              disabled={guardando}
            />
          </div>

          {/* URL de la Imagen */}
          <div>
            <label htmlFor="imagen" className="block text-sm font-semibold text-gray-700 mb-1">
              Imagen principal *
            </label>
            <input
              type="url"
              id="imagen"
              name="imagen"
              value={formData.imagen}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
              placeholder="https://ejemplo.com/imagen.jpg"
              required
              disabled={guardando}
            />
            <div className="mt-2">
              <ImageUploader label="Subir desde el equipo" onUploaded={(url) => setFormData(prev => ({ ...prev, imagen: url }))} />
            </div>
            {formData.imagen && (
              <div className="mt-2">
                <img 
                  src={formData.imagen} 
                  alt="Vista previa" 
                  className="w-full h-40 object-cover rounded-md"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x200?text=Imagen+no+disponible';
                  }}
                />
              </div>
            )}
          </div>

          {/* Introducción */}
          <div>
            <label htmlFor="introduccion" className="block text-sm font-semibold text-gray-700 mb-1">
              Introducción (opcional)
            </label>
            <textarea
              id="introduccion"
              name="introduccion"
              value={formData.introduccion}
              onChange={handleChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#081E48]"
              placeholder="Introducción detallada del tema..."
              disabled={guardando}
            />
          </div>

          {/* Botones */}
          <div className="flex gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={handleCerrar}
              disabled={guardando}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="flex-1 px-4 py-2 bg-[#AA0000] text-white rounded-md hover:bg-[#880000] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {guardando ? 'Guardando...' : 'Crear Tema'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
