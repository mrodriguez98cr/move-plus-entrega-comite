import React, { useState, useEffect } from 'react';
import { API_URL } from '../api/config';
import Header from './Header';
import Footer from './Footer';
import Swal from 'sweetalert2';

interface Documento {
  archivo: string;
  tema_id: number;
  total_fragmentos: number;
  ids_sample: string[];
}

interface DocumentosData {
  total_documentos: number;
  total_fragmentos: number;
  documentos: Documento[];
}



export default function GestionDocumentosRAG() {
  const [documentos, setDocumentos] = useState<DocumentosData | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargarDocumentos = async () => {
    try {
      setCargando(true);
      setError(null);
      
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_URL}/api/rag/documentos/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al cargar documentos');
      }

      const data = await response.json();
      setDocumentos(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const eliminarDocumento = async (tema_id: number, archivo: string) => {
    const result = await Swal.fire({
      title: '¿Eliminar documento?',
      text: `Se eliminará ${archivo} del chatbot.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
    });
    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `${API_URL}/api/rag/documentos/eliminar/?tema_id=${tema_id}&archivo=${encodeURIComponent(archivo)}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Error al eliminar documento');
      }

      alert('✅ Documento eliminado del chatbot');
      cargarDocumentos();
    } catch (err: any) {
      alert('❌ ' + err.message);
    }
  };

  const limpiarTodo = async () => {
    const result = await Swal.fire({
      title: 'Eliminar toda la base RAG',
      text: 'Esta acción eliminará todos los documentos del chatbot. Escribe ELIMINAR_TODO para confirmar.',
      icon: 'warning',
      input: 'text',
      inputPlaceholder: 'ELIMINAR_TODO',
      showCancelButton: true,
      confirmButtonText: 'Eliminar todo',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
    });
    const confirmacion = result.value;

    if (confirmacion !== 'ELIMINAR_TODO') {
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_URL}/api/rag/limpiar/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ confirmacion: 'ELIMINAR_TODO' })
      });

      if (!response.ok) {
        throw new Error('Error al limpiar base de datos');
      }

      alert('✅ Base de datos limpiada completamente');
      cargarDocumentos();
    } catch (err: any) {
      alert('❌ ' + err.message);
    }
  };

  useEffect(() => {
    cargarDocumentos();
  }, []);

  if (cargando && !documentos) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="animate-spin text-4xl mb-4">⚙️</div>
          <p className="text-gray-600">Cargando documentos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
          <p className="text-red-700">❌ {error}</p>
          <button
            onClick={cargarDocumentos}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <Header />
      
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-3xl text-center font-bold mt-10 mb-6 text-[#081e48]">🗄️ Base de Datos del Chatbot</h1>

          </div>
          <button
            onClick={cargarDocumentos}
            disabled={cargando}
            className="w-full sm:w-auto bg-white text-blue-600 px-4 py-2 rounded-lg font-bold hover:bg-blue-50 disabled:opacity-50"
          >
            🔄 Recargar
          </button>
        </div>
      

      {/* Estadísticas */}
      {documentos && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {documentos.total_documentos}
            </div>
            <div className="text-gray-600 text-sm font-medium">
              📄 Documentos PDF
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="text-3xl font-bold text-green-600 mb-1">
              {documentos.total_fragmentos}
            </div>
            <div className="text-gray-600 text-sm font-medium">
              📊 Fragmentos Procesados
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
            <div className="text-3xl font-bold text-purple-600 mb-1">
              {documentos.total_fragmentos > 0
                ? Math.round(documentos.total_fragmentos / documentos.total_documentos)
                : 0}
            </div>
            <div className="text-gray-600 text-sm font-medium">
              📈 Fragmentos por Doc (promedio)
            </div>
          </div>
        </div>
      )}

      {/* Lista de documentos */}
      {documentos && documentos.documentos.length > 0 ? (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gray-50 border-b px-6 py-3">
            <h2 className="text-lg font-bold text-gray-800">
              📚 Documentos Procesados
            </h2>
          </div>

          <div className="divide-y">
            {documentos.documentos.map((doc, index) => (
              <div
                key={index}
                className="p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">
                        PDF
                      </span>
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
                        Tema {doc.tema_id}
                      </span>
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                        {doc.total_fragmentos} fragmentos
                      </span>
                    </div>
                    
                    <h3 className="font-semibold text-gray-800 mb-1 break-words">
                      {doc.archivo}
                    </h3>
                    
                    <p className="text-xs text-gray-500 font-mono break-all">
                      IDs: {doc.ids_sample.join(', ')}...
                    </p>
                  </div>

                  <button
                    onClick={() => eliminarDocumento(doc.tema_id, doc.archivo)}
                    className="w-full sm:w-auto bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm font-bold sm:ml-4"
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">
            No hay documentos procesados
          </h3>
          <p className="text-gray-600">
            Sube PDFs desde los temas para que el chatbot pueda responder preguntas
          </p>
        </div>
      )}

      {/* Zona de peligro */}
      {documentos && documentos.total_documentos > 0 && (
        <div className="mt-6 bg-red-50 border-2 border-red-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-red-800 mb-2">
            ⚠️ Zona de Peligro
          </h3>
          <p className="text-red-700 text-sm mb-4">
            Esta acción eliminará TODOS los documentos de la base de datos del chatbot.
            No se puede deshacer.
          </p>
          <button
            onClick={limpiarTodo}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 font-bold"
          >
            🗑️ Limpiar Base de Datos Completa
          </button>
        </div>
      )}
      </main>
      <Footer />
    </div>
    
  );
}
