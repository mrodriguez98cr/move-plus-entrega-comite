import { useParams } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import { TemasContext, Tema } from '../context/TemasContext';
import { AuthContext } from '../context/AuthContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import IndiceFlotanteTemas from '../components/IndiceFlotanteTemas';
import GaleriaSeccion from '../components/GaleriaSeccion';
import TipoAprendizajeCard from '../components/TipoAprendizajeCard';
import AgregarContenido from '../components/AgregarContenido';
import ModalEditarTarjeta from '../components/ModalEditarTarjeta';
import ModalDetalleTarjeta from '../components/ModalDetalleTarjeta';
import { tarjetasService } from "../api/tarjetasService";
import { Tarjeta } from '../types';
import { MENSAJES, TARJETA_DEFAULT } from '../constants';
import ChatButton from '../components/ChatButton';
import Swal from 'sweetalert2';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

export default function TemaPage() {
  const { ruta } = useParams<{ ruta: string }>();
  const context = useContext(TemasContext);
  const authContext = useContext(AuthContext);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [tarjetaEditando, setTarjetaEditando] = useState<{
    tarjeta: Tarjeta;
    index: number;
  } | null>(null);

  // Estados para modal de detalle
  const [modalDetalleAbierto, setModalDetalleAbierto] = useState(false);
  const [tarjetaSeleccionada, setTarjetaSeleccionada] = useState<Tarjeta | null>(null);

  const [tema, setTema] = useState<Tema | null>(null);
  const [tarjetas, setTarjetas] = useState<Tarjeta[]>([]);
  const [cargandoTarjetas, setCargandoTarjetas] = useState(true);

  if (!context) return null;
  const { temas, cargarTemas } = context;

  const isAuthenticated = authContext?.isAuthenticated || false;

  // Buscar tema
  useEffect(() => {
    const temaEncontrado = temas.find((t) => t.ruta === ruta);
    setTema(temaEncontrado || null);
  }, [temas, ruta]);

  // Cargar tarjetas
  useEffect(() => {
    if (tema?.id) {
      cargarTarjetasTema();
    }
  }, [tema?.id]);

  const cargarTarjetasTema = async () => {
    if (!tema?.id) return;

    try {
      setCargandoTarjetas(true);
      const tarjetasData = await tarjetasService.obtenerPorTema(tema.id);
      setTarjetas(tarjetasData);
    } catch (error) {
      console.error("Error al cargar tarjetas:", error);
    } finally {
      setCargandoTarjetas(false);
    }
  };

  if (!tema) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Tema no encontrado
          </h1>
          <p className="text-gray-600">{MENSAJES.TEMA_NO_ENCONTRADO}</p>
        </div>
      </div>
    );
  }

  const tarjetasParaMostrar =
    tarjetas.length > 0 ? tarjetas : [TARJETA_DEFAULT];

  // Acciones para edición
  const handleEliminarTarjeta = async (index: number) => {
    const tarjeta = tarjetas[index];
    if (!tarjeta?.id) return;

    const result = await Swal.fire({
      title: '¿Eliminar tarjeta?',
      text: MENSAJES.CONFIRMACION_ELIMINAR,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
    });
    if (!result.isConfirmed) return;

    try {
      await tarjetasService.eliminar(tarjeta.id);
      await cargarTarjetasTema();
      alert("✅ Tarjeta eliminada con éxito");
    } catch (error: any) {
      console.error(error);
      alert("❌ Error al eliminar la tarjeta");
    }
  };

  const handleEditarTarjeta = (index: number) => {
    const tarjeta = tarjetas[index];
    if (!tarjeta) return;
    setTarjetaEditando({ tarjeta, index });
    setModalAbierto(true);
  };

  const handleGuardarEdicion = async (tarjetaEditada: Tarjeta) => {
    if (!tema?.id) return;

    try {
      if (!tarjetaEditando) {
        await tarjetasService.crear({
          tema: tema.id,
          titulo: tarjetaEditada.titulo,
          descripcion: tarjetaEditada.descripcion,
          imagen: tarjetaEditada.imagen,
          contenido_completo: tarjetaEditada.contenido_completo,
          imagenes_adicionales: tarjetaEditada.imagenes_adicionales,
          videos: tarjetaEditada.videos,
          archivos: tarjetaEditada.archivos,
        });
      } else {
        const tarjetaId = tarjetaEditando.tarjeta.id || tarjetaEditada.id;

        if (!tarjetaId) return;

        await tarjetasService.actualizar(tarjetaId, {
          titulo: tarjetaEditada.titulo,
          descripcion: tarjetaEditada.descripcion,
          imagen: tarjetaEditada.imagen,
          contenido_completo: tarjetaEditada.contenido_completo,
          imagenes_adicionales: tarjetaEditada.imagenes_adicionales,
          videos: tarjetaEditada.videos,
          archivos: tarjetaEditada.archivos,
        });
      }

      await cargarTarjetasTema();
      
      setModalAbierto(false);
      setTarjetaEditando(null);
      alert("✅ Tarjeta guardada exitosamente");
    } catch (error) {
      console.error("❌ Error al guardar:", error);
      alert("❌ Error al guardar tarjeta");
    }
  };

  const handleAgregarTarjeta = () => {
    setTarjetaEditando(null);
    setModalAbierto(true);
  };

  const moverTarjeta = async (index: number, direccion: -1 | 1) => {
    if (!tema?.id) return;
    const destino = index + direccion;
    if (destino < 0 || destino >= tarjetas.length) return;
    const ids = tarjetas.map((tarjeta) => tarjeta.id).filter((id): id is number => typeof id === 'number');
    [ids[index], ids[destino]] = [ids[destino], ids[index]];
    try {
      await tarjetasService.ordenar(tema.id, ids);
      await cargarTarjetasTema();
    } catch (error) {
      console.error(error);
      alert('No se pudo guardar el orden de las tarjetas.');
    }
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
    setTarjetaEditando(null);
  };

  // Acciones para modal de detalle
  const handleVerDetalleTarjeta = (tarjeta: Tarjeta) => {
    setTarjetaSeleccionada(tarjeta);
    setModalDetalleAbierto(true);
  };

  const handleCerrarModalDetalle = () => {
    setModalDetalleAbierto(false);
    setTarjetaSeleccionada(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Header />

      <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 sm:space-y-10">
        {/* Título */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#081E48] break-words">
            {tema.titulo}
          </h1>
          {isAuthenticated && (
            <AgregarContenido tema={tema} onActualizado={cargarTemas} />
          )}
        </div>

        <p className="text-gray-700">{tema.descripcion}</p>

        {/* Introducción */}
        <section>
          <h2 className="text-xl font-semibold text-[#081E48] mb-2">
            Introducción
          </h2>
          <p className="text-gray-700">
            {tema.introduccion || MENSAJES.SIN_INTRODUCCION}
          </p>
        </section>

        {/* Tarjetas */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-[#081E48]">
              Tarjetas
            </h2>
            {isAuthenticated && (
              <button
                onClick={handleAgregarTarjeta}
                className="bg-[#AA0000] text-white px-4 py-2 rounded-md hover:bg-[#555555] transition-colors"
              >
                + Agregar Tarjeta
              </button>
            )}
          </div>

          {cargandoTarjetas ? (
            <p className="text-center text-gray-600">
              Cargando tarjetas...
            </p>
          ) : (
            <Swiper
              modules={[Pagination]}
              pagination={{ clickable: true }}
              spaceBetween={20}
              slidesPerView={1}
              breakpoints={{
                640: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
              className="!pb-12"
            >
              {tarjetasParaMostrar.map((tarjeta, i) => (
                <SwiperSlide
                  key={`tarjeta-${tema.id}-${i}`}
                  className="!h-auto"
                >
                  <div
                  className="relative h-full cursor-pointer"
                  onClick={() => handleVerDetalleTarjeta(tarjeta)}
                >
                  <TipoAprendizajeCard
                    titulo={tarjeta.titulo}
                    descripcion={tarjeta.descripcion}
                    imagen={tarjeta.imagen}
                  />

                  {tarjeta.id && isAuthenticated && (
                    <div className="absolute top-2 right-2 flex gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); moverTarjeta(i, -1); }}
                        disabled={i === 0}
                        className="bg-[#081E48] text-white px-2 py-1 rounded text-sm disabled:opacity-40"
                        title="Subir tarjeta"
                      >
                        ↑
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); moverTarjeta(i, 1); }}
                        disabled={i === tarjetas.length - 1}
                        className="bg-[#081E48] text-white px-2 py-1 rounded text-sm disabled:opacity-40"
                        title="Bajar tarjeta"
                      >
                        ↓
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditarTarjeta(i);
                        }}
                        className="bg-yellow-500 text-white px-2 py-1 rounded text-sm hover:bg-yellow-600"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEliminarTarjeta(i);
                        }}
                        className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
                      >
                        ✖️
                      </button>
                    </div>
                  )}
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </section>

        {/* Galería fotos */}
        <GaleriaSeccion
          titulo="Fotos"
          tipo="fotos"
          items={tema.galeria?.fotos}
          mensajeVacio={MENSAJES.SIN_FOTOS}
        />

        {/* Galerías finales */}
        <GaleriaSeccion
          titulo="Videos"
          tipo="videos"
          items={tema.galeria?.videos}
          mensajeVacio={MENSAJES.SIN_VIDEOS}
        />

        <GaleriaSeccion
          titulo="Archivos Adjuntos"
          tipo="archivos"
          items={tema.galeria?.archivos}
          mensajeVacio={MENSAJES.SIN_ARCHIVOS}
        />

        {/* Referencias Bibliográficas */}
        {tema.referencias_bibliograficas && (
          <section>
            <h2 className="text-xl font-semibold text-[#081E48] mb-4">
              📚 Referencias Bibliográficas
            </h2>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap text-gray-700 text-sm leading-relaxed font-sans">
                  {tema.referencias_bibliograficas}
                </pre>
              </div>
            </div>
          </section>
        )}
      </main>

      <IndiceFlotanteTemas />
      <ChatButton />
      <Footer />

      <ModalEditarTarjeta
        isOpen={modalAbierto}
        onClose={handleCerrarModal}
        tarjeta={tarjetaEditando?.tarjeta || null}
        onGuardar={handleGuardarEdicion}
      />

      <ModalDetalleTarjeta
        isOpen={modalDetalleAbierto}
        onClose={handleCerrarModalDetalle}
        tarjeta={tarjetaSeleccionada}
      />
    </div>

    
  );

  
}
