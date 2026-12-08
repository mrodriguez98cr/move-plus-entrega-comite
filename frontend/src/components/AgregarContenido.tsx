import React, { useState, useContext, useEffect } from "react";
import { TemasContext, Tema } from "../context/TemasContext";
import Modal from "./Modal";
import UploadPDF from "./UploadPDF";
import ImageUploader from "./ImageUploader";
import { validarURL, validarURLVideo } from "../validators";
import { LIMITES } from "../constants";
import { convertirAEmbed } from "../videoHelpers";

interface Props {
  tema: Tema;
  onActualizado?: () => void;
}

type Pestana = "general" | "fotos" | "videos" | "archivos" | "referencias";

export default function AgregarContenido({ tema, onActualizado }: Props) {
  const context = useContext(TemasContext);
  if (!context) return null;
  const { editarTema } = context;

  const [abierto, setAbierto] = useState(false);
  const [pestanaActiva, setPestanaActiva] = useState<Pestana>("general");

  const [introduccion, setIntroduccion] = useState(tema.introduccion || "");
  const [referencias, setReferencias] = useState(
    tema.referencias_bibliograficas || ""
  );

  const [foto, setFoto] = useState("");
  const [video, setVideo] = useState("");
  const [archivo, setArchivo] = useState("");

  const [fotos, setFotos] = useState<string[]>(tema.galeria?.fotos || []);
  const [videos, setVideos] = useState<string[]>(tema.galeria?.videos || []);
const [archivos, setArchivos] = useState<string[]>(
  (tema.galeria?.archivos || []).filter(
    a => a && typeof a === 'string' && a.trim() !== ''
  )
);

  const [errorFoto, setErrorFoto] = useState("");
  const [errorVideo, setErrorVideo] = useState("");
  const [errorArchivo, setErrorArchivo] = useState("");

  const [valoresIniciales, setValoresIniciales] = useState({
    introduccion: tema.introduccion || "",
    referencias: tema.referencias_bibliograficas || "",
    fotos: tema.galeria?.fotos || [],
    videos: tema.galeria?.videos || [],
    archivos: tema.galeria?.archivos || [],
  });

useEffect(() => {
  if (abierto) {
    setIntroduccion(tema.introduccion || "");
    setReferencias(tema.referencias_bibliograficas || "");
    setFotos(tema.galeria?.fotos || []);
    setVideos(tema.galeria?.videos || []);
    
    // ✅ FILTRAR archivos nulos al cargar
    const archivosLimpios = (tema.galeria?.archivos || []).filter(
      a => a && typeof a === 'string' && a.trim() !== ''
    );
    setArchivos(archivosLimpios);
    
    setValoresIniciales({
      introduccion: tema.introduccion || "",
      referencias: tema.referencias_bibliograficas || "",
      fotos: tema.galeria?.fotos || [],
      videos: tema.galeria?.videos || [],
      archivos: archivosLimpios, // ✅ Usar los archivos limpios
    });
  }
}, [abierto, tema]);

  /* =======================
     MANEJADORES
  ======================= */

  const handleAgregarFoto = () => {
    if (!foto.trim()) {
      setErrorFoto("La URL no puede estar vacía");
      return;
    }

    const validacion = validarURL(foto.trim());
    if (!validacion.isValid) {
      setErrorFoto(validacion.error || "URL inválida");
      return;
    }

    setFotos((prev) => [...prev, foto.trim()]);
    setFoto("");
    setErrorFoto("");
  };

  const handleAgregarVideo = () => {
    if (!video.trim()) {
      setErrorVideo("La URL no puede estar vacía");
      return;
    }

    const validacion = validarURLVideo(video.trim());
    if (!validacion.isValid) {
      setErrorVideo(validacion.error || "URL inválida");
      return;
    }

    setVideos((prev) => [...prev, convertirAEmbed(video.trim())]);
    setVideo("");
    setErrorVideo("");
  };

  const handleGuardar = async () => {
    await editarTema(tema.id, {
      introduccion,
      referencias_bibliograficas: referencias,
      galeria: { fotos, videos, archivos },
    });

    alert("✅ Contenido guardado con éxito");
    setAbierto(false);
    if (onActualizado) await onActualizado();
  };

  const hayCambiosSinGuardar =
    introduccion !== valoresIniciales.introduccion ||
    referencias !== valoresIniciales.referencias ||
    JSON.stringify(fotos) !== JSON.stringify(valoresIniciales.fotos) ||
    JSON.stringify(videos) !== JSON.stringify(valoresIniciales.videos) ||
    JSON.stringify(archivos) !== JSON.stringify(valoresIniciales.archivos);

  /* =======================
     RENDER
  ======================= */

  return (
    <>
      <button
        onClick={() => setAbierto(true)}
        className="bg-[#AA0000] text-white px-4 py-2 rounded-lg"
      >
        Agregar Contenido
      </button>

      <Modal
        isOpen={abierto}
        onClose={() => setAbierto(false)}
        titulo="Agregar Contenido"
      >
        {hayCambiosSinGuardar && (
          <div className="bg-yellow-50 border p-2 rounded mb-4 text-sm">
            ⚠️ Tienes cambios sin guardar
          </div>
        )}

        {/* Pestañas */}
        <div className="flex border-b mb-4">
          {(
            ["general", "fotos", "videos", "archivos", "referencias"] as Pestana[]
          ).map((p) => (
            <button
              key={p}
              onClick={() => setPestanaActiva(p)}
              className={`px-3 py-2 text-sm font-semibold ${
                pestanaActiva === p
                  ? "border-b-2 border-[#081E48]"
                  : "text-gray-500"
              }`}
            >
              {p.toUpperCase()}
            </button>
          ))}
        </div>

        {/* ================= GENERAL ================= */}
        {pestanaActiva === "general" && (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Introducción
            </label>
            <textarea
              value={introduccion}
              onChange={(e) => setIntroduccion(e.target.value)}
              className="w-full border rounded-lg p-3 min-h-[180px] text-sm"
              maxLength={LIMITES.DESCRIPCION_TEMA.MAX}
            />
            <p className="text-xs text-gray-500">
              {introduccion.length}/{LIMITES.DESCRIPCION_TEMA.MAX}
            </p>
          </div>
        )}

        {/* ================= FOTOS ================= */}
        {pestanaActiva === "fotos" && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                value={foto}
                onChange={(e) => {
                  setFoto(e.target.value);
                  setErrorFoto("");
                }}
                placeholder="https://ejemplo.com/imagen.jpg"
                className="flex-1 border rounded p-2 text-sm"
              />
              <button
                onClick={handleAgregarFoto}
                className="bg-[#AA0000] text-white px-4 rounded"
              >
                +
              </button>
            </div>
            <ImageUploader label="Subir foto desde el equipo" onUploaded={(url) => { setFotos((prev) => [...prev, url]); setErrorFoto(""); }} />

            {fotos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {fotos.map((f, i) => (
                  <div key={i} className="relative">
                    <img
                      src={f}
                      alt={`Foto ${i + 1}`}
                      className="w-full h-32 object-cover rounded"
                    />
                    <button
                      onClick={() =>
                        setFotos((prev) => prev.filter((_, x) => x !== i))
                      }
                      className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">
                No hay fotos agregadas
              </p>
            )}
          </div>
        )}

        {/* ================= VIDEOS ================= */}
        {pestanaActiva === "videos" && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                value={video}
                onChange={(e) => {
                  setVideo(e.target.value);
                  setErrorVideo("");
                }}
                placeholder="URL de YouTube / Vimeo"
                className="flex-1 border rounded p-2 text-sm"
              />
              <button
                onClick={handleAgregarVideo}
                className="bg-[#AA0000] text-white px-4 rounded"
              >
                +
              </button>
            </div>

            {videos.map((v, i) => (
              <div key={i} className="border rounded p-2">
                <div className="flex justify-between mb-2">
                  <span className="text-xs text-gray-500">
                    Video {i + 1}
                  </span>
                  <button
                    onClick={() =>
                      setVideos((prev) => prev.filter((_, x) => x !== i))
                    }
                    className="text-red-500 text-xs"
                  >
                    Eliminar
                  </button>
                </div>
                <div className="aspect-video">
                  <iframe
                    src={v}
                    title={`Video ${i + 1}`}
                    className="w-full h-full rounded"
                    allowFullScreen
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= ARCHIVOS ================= */}
        {pestanaActiva === "archivos" && (
          <div className="space-y-6">
            <UploadPDF
              temaId={tema.id}
              onUploadSuccess={(url) =>
                setArchivos((prev) => [...prev, url])
              }
            />

            <div>
              <input
                value={archivo}
                onChange={(e) => {
                  setArchivo(e.target.value);
                  setErrorArchivo("");
                }}
                placeholder="https://ejemplo.com/documento.pdf"
                className="w-full border rounded p-2 text-sm"
              />
              <button
                onClick={() => {
                  if (!archivo.endsWith(".pdf")) {
                    setErrorArchivo("Debe ser un PDF");
                    return;
                  }
                  setArchivos((prev) => [...prev, archivo]);
                  setArchivo("");
                }}
                className="mt-2 bg-blue-600 text-white px-4 py-1 rounded"
              >
                Agregar PDF
              </button>
            </div>

            {archivos.map((a, i) => (
              <div key={i} className="flex justify-between items-center">
                <a
                  href={a}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 text-sm truncate"
                >
                  {a.split("/").pop()}
                </a>
                <button
                  onClick={() =>
                    setArchivos((prev) => prev.filter((x) => x !== a))
                  }
                  className="text-red-500"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ================= REFERENCIAS ================= */}
        {pestanaActiva === "referencias" && (
          <textarea
            value={referencias}
            onChange={(e) => setReferencias(e.target.value)}
            className="w-full border rounded-lg p-3 min-h-[200px] text-sm"
          />
        )}

        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setAbierto(false)}>Cancelar</button>
          <button
            onClick={handleGuardar}
            disabled={!hayCambiosSinGuardar}
            className={`px-4 py-2 rounded text-white ${
              hayCambiosSinGuardar
                ? "bg-[#AA0000]"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Guardar
          </button>
        </div>
      </Modal>
    </>
  );
}
