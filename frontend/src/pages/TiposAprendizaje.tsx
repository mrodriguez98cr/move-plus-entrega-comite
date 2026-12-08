// src/pages/TiposAprendizaje.tsx
import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ChatButton from "../components/ChatButton";
import TipoAprendizajeCard from "../components/TipoAprendizajeCard";
import Indice from "../components/IndiceFlotanteTemas";
import { API_URL } from "../api/config";

const tipos = [
  {
    id: "aprendizaje-visual",
    titulo: "Aprendizaje Visual",
    descripcion: "Aprender mediante imágenes, gráficos y esquemas.",
    imagen: "https://cdn-icons-png.flaticon.com/512/4228/4228685.png",
  },
  {
    id: "aprendizaje-auditivo",
    titulo: "Aprendizaje Auditivo",
    descripcion: "Aprender escuchando: sonidos, música o palabras habladas.",
    imagen: "https://cdn-icons-png.flaticon.com/512/4149/4149685.png",
  },
  {
    id: "aprendizaje-kinestesico",
    titulo: "Aprendizaje Kinestésico",
    descripcion: "Aprender haciendo, tocando y moviéndose.",
    imagen: "https://cdn-icons-png.flaticon.com/512/3393/3393546.png",
  },
  {
    id: "aprendizaje-por-observacion",
    titulo: "Aprendizaje por Observación",
    descripcion: "Aprender imitando el comportamiento de otros.",
    imagen: "https://cdn-icons-png.flaticon.com/512/5087/5087579.png",
  },
  {
    id: "aprendizaje-multimedia",
    titulo: "Aprendizaje Multimedia",
    descripcion: "Uso de audio, video e imágenes para aprender.",
    imagen: "https://cdn-icons-png.flaticon.com/512/3242/3242257.png",
  },
  {
    id: "elearning-aprendizaje-aumentado",
    titulo: "E-learning y Aprendizaje Aumentado",
    descripcion: "Aprender en línea con contenido adaptativo.",
    imagen: "https://cdn-icons-png.flaticon.com/512/4230/4230621.png",
  },
  {
    id: "aprendizaje-mejorado-tecnologia",
    titulo: "Aprendizaje Mejorado por Tecnología",
    descripcion: "Uso de tecnología para enriquecer el proceso educativo.",
    imagen: "https://cdn-icons-png.flaticon.com/512/11492/11492032.png",
  },
  {
    id: "aprendizaje-memoristico",
    titulo: "Aprendizaje Memorístico",
    descripcion: "Aprendizaje basado en repetición y memorización.",
    imagen: "https://cdn-icons-png.flaticon.com/512/870/870201.png",
  },
  {
    id: "aprendizaje-significativo",
    titulo: "Aprendizaje Significativo",
    descripcion: "Relacionar lo nuevo con conocimientos previos.",
    imagen: "https://cdn-icons-png.flaticon.com/512/3500/3500833.png",
  },
  {
    id: "aprendizaje-informal",
    titulo: "Aprendizaje Informal",
    descripcion: "Aprender por la experiencia diaria y espontánea.",
    imagen: "https://cdn-icons-png.flaticon.com/512/5769/5769207.png",
  },
  {
    id: "aprendizaje-formal",
    titulo: "Aprendizaje Formal",
    descripcion: "Ocurre en entornos estructurados como la escuela.",
    imagen: "https://cdn-icons-png.flaticon.com/512/2582/2582609.png",
  },
  {
    id: "aprendizaje-no-formal",
    titulo: "Aprendizaje No Formal",
    descripcion: "Organizado pero fuera del sistema educativo oficial.",
    imagen: "https://cdn-icons-png.flaticon.com/512/4351/4351789.png",
  },
  {
    id: "aprendizaje-tangencial",
    titulo: "Aprendizaje Tangencial",
    descripcion: "Autoeducación a partir de intereses personales.",
    imagen: "https://cdn-icons-png.flaticon.com/512/4383/4383146.png",
  },
  {
    id: "aprendizaje-activo",
    titulo: "Aprendizaje Activo",
    descripcion: "El estudiante toma el control de su aprendizaje.",
    imagen: "https://cdn-icons-png.flaticon.com/512/4299/4299736.png",
  },
  {
    id: "aprendizaje-sincrono",
    titulo: "Aprendizaje Síncrono",
    descripcion: "Ocurre en tiempo real entre estudiantes y docentes.",
    imagen: "https://cdn-icons-png.flaticon.com/512/3075/3075977.png",
  },
  {
    id: "aprendizaje-asincrono",
    titulo: "Aprendizaje Asíncrono",
    descripcion: "Se da sin coincidencia temporal entre participantes.",
    imagen: "https://cdn-icons-png.flaticon.com/512/3075/3075972.png",
  },
];

// Crear los elementos del índice
const indiceItems = tipos.map((t) => ({
  id: t.titulo.replace(/\s+/g, "-").toLowerCase(),
  label: t.titulo,
}));


export default function TiposAprendizaje() {
  const [filtro, setFiltro] = useState("");

  const resultados = tipos.filter((t) =>
    t.titulo.toLowerCase().includes(filtro.toLowerCase())
  );

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col">
      <Header />
      

      <main className="flex-grow p-6">
        <h1 className="text-3xl text-center font-bold text-[#009EE2] mb-6">
          📘 Tipos de Aprendizaje
        </h1>

        {/* Barra de búsqueda */}
        <div className="max-w-md mx-auto mb-8">
          <input
            type="text"
            placeholder="🔍 Buscar tipo de aprendizaje..."
            className="w-full px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
        </div>


        {/* Tarjetas */}
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 max-w-6xl mx-auto">
          {resultados.map((tipo) => (
            <div
              key={tipo.titulo}
              className="transform transition hover:scale-105"
            >
              <TipoAprendizajeCard
                titulo={tipo.titulo}
                descripcion={tipo.descripcion}
                imagen={tipo.imagen}
              />
            </div>
            
          ))}
        </div>
        
      </main>

      

      <ChatButton />
      <Footer />
    </div>
  );
}