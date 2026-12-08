import React, { useState } from 'react';
import { API_URL } from '../api/config';

interface UploadPDFProps {
  temaId: number;
  onUploadSuccess: (urlPdf: string) => void;
}

export default function UploadPDF({ temaId, onUploadSuccess }: UploadPDFProps) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progreso, setProgreso] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (!file) {
      setArchivo(null);
      return;
    }

    // Validar que sea PDF
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Solo se permiten archivos PDF');
      setArchivo(null);
      return;
    }

    // Validar tamaño (25MB)
    if (file.size > 26214400) {
      setError('El archivo es demasiado grande. Máximo 25MB');
      setArchivo(null);
      return;
    }

    setError(null);
    setArchivo(file);
  };

  const handleUpload = async () => {
    if (!archivo) {
      setError('Selecciona un archivo PDF primero');
      return;
    }

    try {
      setSubiendo(true);
      setProgreso(0);
      setError(null);

      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Debes iniciar sesión para subir archivos');
      }

      const formData = new FormData();
      formData.append('pdf', archivo);

      const xhr = new XMLHttpRequest();

      // Progreso de subida
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const porcentaje = Math.round((e.loaded / e.total) * 100);
          setProgreso(porcentaje);
        }
      });

      // Promesa para manejar la respuesta
      const uploadPromise = new Promise<any>((resolve, reject) => {
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              resolve(response);
            } catch (e) {
              reject(new Error('Error al procesar la respuesta del servidor'));
            }
          } else {
            try {
              const errorResponse = JSON.parse(xhr.responseText);
              reject(new Error(errorResponse.error || errorResponse.detail || 'Error al subir el archivo'));
            } catch (e) {
              reject(new Error('Error al subir el archivo'));
            }
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('No se pudo conectar con el backend. Verifica que http://localhost:8000 esté activo e intenta de nuevo.'));
        });

        xhr.addEventListener('timeout', () => {
          reject(new Error('El servidor tardó demasiado procesando el PDF. Intenta con un archivo más pequeño o vuelve a intentarlo.'));
        });

        xhr.addEventListener('abort', () => {
          reject(new Error('Subida cancelada'));
        });
      });

      xhr.open('POST', `${API_URL}/api/temas/${temaId}/upload_pdf/`);
      xhr.timeout = 300000;
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);

      const response = await uploadPromise;

      alert('✅ PDF subido y procesado exitosamente para el chatbot.');
      
      // Notificar al padre con la URL del archivo
      if (response.url) {
        onUploadSuccess(response.url);
      }

      setArchivo(null);
      setProgreso(0);
      
      // Limpiar el input
      const fileInput = document.getElementById('pdf-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

    } catch (err: any) {
      console.error('Error al subir PDF:', err);
      setError(err.message || 'Error al subir el archivo');
    } finally {
      setSubiendo(false);
    }
  };

  // Prevenir cierre de ventana durante la subida
  React.useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (subiendo) {
        e.preventDefault();
        e.returnValue = ''; // Chrome requiere esto
        return 'Hay una subida en progreso. ¿Estás seguro de que quieres salir?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [subiendo]);

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-md p-4 sm:p-6 border-2 border-blue-200">
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center text-2xl shadow-lg">
          📄
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-800">Subir PDF para Chatbot</h3>
          <p className="text-xs sm:text-sm text-gray-600">
            El PDF se procesará automáticamente para consultas del chatbot
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-3 mb-4 animate-shake">
          <p className="text-red-700 text-sm font-medium">❌ {error}</p>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label 
            htmlFor="pdf-upload" 
            className="block text-sm font-bold text-gray-700 mb-2"
          >
            📎 Seleccionar PDF (máx. 25MB)
          </label>
          <input
            id="pdf-upload"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            disabled={subiendo}
            className="block w-full text-sm text-gray-600
              file:mr-4 file:py-3 file:px-4
              file:rounded-lg file:border-0
              file:text-sm file:font-bold
              file:bg-blue-600 file:text-white
              hover:file:bg-blue-700
              file:cursor-pointer
              file:shadow-md
              disabled:opacity-50 disabled:cursor-not-allowed
              cursor-pointer"
          />
          <p className="text-xs text-gray-500 mt-1">
            ⚠️ Solo archivos PDF. Será procesado para que el chatbot pueda responder preguntas.
          </p>
        </div>

        {archivo && (
          <div className="bg-white rounded-lg p-4 border-2 border-blue-200 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-red-100 text-red-700 rounded-lg px-3 py-2 font-bold text-sm">
                PDF
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{archivo.name}</p>
                <p className="text-xs text-gray-500">
                  {(archivo.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              {!subiendo && (
                <button
                  onClick={() => {
                    setArchivo(null);
                    const fileInput = document.getElementById('pdf-upload') as HTMLInputElement;
                    if (fileInput) fileInput.value = '';
                  }}
                  className="text-red-500 hover:text-red-700 font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {subiendo && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-700 font-semibold">
                {progreso < 100 ? '📤 Subiendo...' : '⚙️ Procesando para chatbot...'}
              </span>
              <span className="text-blue-700 font-bold">{progreso}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
              <div 
                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-300 flex items-center justify-end pr-2"
                style={{ width: `${progreso}%` }}
              >
                {progreso > 10 && (
                  <span className="text-white text-xs font-bold">{progreso}%</span>
                )}
              </div>
            </div>
            <p className="text-xs text-gray-600 text-center">
              ⚠️ No cierres esta ventana hasta que termine
            </p>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!archivo || subiendo}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-lg font-bold hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-base"
        >
          {subiendo ? (
            <>
              <span className="inline-block animate-spin mr-2">⚙️</span>
              {progreso < 100 ? 'Subiendo...' : 'Procesando...'}
            </>
          ) : (
            '📤 Subir y Procesar PDF'
          )}
        </button>
      </div>

      <div className="mt-4 bg-blue-100 rounded-lg p-3 border border-blue-300">
        <p className="text-xs text-blue-800 font-medium leading-relaxed">
          💡 <strong>Importante:</strong> Una vez subido, el PDF se procesará automáticamente. 
          El chatbot podrá responder preguntas sobre su contenido. Este proceso puede tardar unos segundos dependiendo del tamaño del archivo.
        </p>
      </div>
    </div>
  );
}
