
// src/components/Header.tsx

import Header from "../components/Header";
import Footer from "../components/Footer";
import ChatButton from "../components/ChatButton";
import IndiceFlotanteTemas from "../components/IndiceFlotanteTemas";

export default function PlanEstudios() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-100 font-sans">
      {/* Encabezado */}
      <Header />

      {/* Contenido principal */}
<main className="max-w-5xl mx-auto py-8 sm:py-10 px-4 sm:px-6 flex-grow">
  <h1 className="text-2xl sm:text-3xl font-bold text-[#009EE2] mb-6 sm:mb-8 text-center">
    Plan de Estudios – Ciencias del Movimiento Humano
  </h1>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
    {[
      {
        ciclo: "I Ciclo (Primer Nivel)",
        cursos: [
          "Estudios Generales I",
          "Estudios Generales II",
          "Teorías y Modelos de Aprendizaje",
          "Introducción a las Ciencias del Movimiento Humano",
          "Atletismo",
          "Natación y deportes acuáticos",
          "Inglés I",
        ],
      },
      {
        ciclo: "II Ciclo (Primer Nivel)",
        cursos: [
          "Estudios Generales III",
          "Estudios Generales IV",
          "Neurociencia",
          "Gimnasia",
          "Actividades con música",
          "El juego y su impacto social",
          "Inglés II",
        ],
      },
      {
        ciclo: "I Ciclo (Segundo Nivel)",
        cursos: [
          "Anatomía funcional",
          "Entrenamiento contra resistencia I",
          "Metodología de la investigación",
          "Sistematización de la información",
          "Fundamentos de la recreación",
          "Optativo I (libre)",
        ],
      },
      {
        ciclo: "II Ciclo (Segundo Nivel)",
        cursos: [
          "Evaluación de la Aptitud Física",
          "Entrenamiento contra resistencia II",
          "Fisiología del ejercicio I",
          "Baloncesto I",
          "Balonmano I",
          "Voleibol I",
          "Estructura del Movimiento Humano",
        ],
      },
      {
        ciclo: "I Ciclo (Tercer Nivel)",
        cursos: [
          "Planificación curricular de la Educación Física",
          "Kinesiología y biomecánica",
          "Fisiología del ejercicio II",
          "Baloncesto II",
          "Balonmano II",
          "Voleibol II",
          "Desarrollo Motor",
        ],
      },
      {
        ciclo: "II Ciclo (Tercer Nivel)",
        cursos: [
          "Evaluación de los aprendizajes",
          "Planificación y prescripción del ejercicio",
          "Entrenamiento de las cualidades físicas",
          "Fútbol I",
          "Procesos motrices en la adultez",
          "Optativo II (disciplinario)",
        ],
      },
      {
        ciclo: "I Ciclo (Cuarto Nivel)",
        cursos: [
          "Práctica Profesional Supervisada",
          "Campamentos y vida al aire libre",
          "Gestión de empresas I",
          "Fútbol II",
          "Aprendizaje motor",
          "Optativo III (disciplinario)",
        ],
      },
      {
        ciclo: "II Ciclo (Cuarto Nivel)",
        cursos: [
          "Lesiones deportivas y primeros auxilios",
          "Alimentación y ejercicio físico",
          "Futsal",
          "Actividad física para personas con discapacidad",
          "Gestión de empresas II",
          "Optativo IV (disciplinario)",
        ],
      },
    ].map((nivel, index) => (
      <div key={index}>
        <h2 className="text-lg sm:text-xl font-semibold text-[#009EE2] mb-3 sm:mb-4">{nivel.ciclo}</h2>
        <ul className="list-disc pl-5 sm:pl-6 space-y-1 text-sm sm:text-base text-gray-800">
          {nivel.cursos.map((curso, i) => (
            <li key={i}>{curso}</li>
          ))}
        </ul>
      </div>
    ))}
  </div>


  <div className="mt-8 text-center">
    <a
      href="https://documentos.una.ac.cr/bitstream/handle/unadocs/14541/Bach.%20Ciencias%20del%20Mov%20Humano.pdf?sequence=1&isAllowed=y"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block bg-[#009EE2] text-white px-6 py-3 rounded-full hover:bg-blue-600 transition"
    >
      📄 Ver Documento Oficial del Plan (PDF)
    </a>
  </div>
</main>

<IndiceFlotanteTemas />

      {/* Botón flotante */}
      <ChatButton />

      {/* Componente de pie de página */}

      {/* Footer */}
      <Footer />

      {/* Componente de Chat */}

    </div>
  );
}
