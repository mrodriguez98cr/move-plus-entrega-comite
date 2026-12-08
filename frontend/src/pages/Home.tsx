import React, { useContext } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination, Autoplay } from "swiper/modules";
import { Link } from "react-router-dom";
import { TemasContext } from "../context/TemasContext";
import { AuthContext } from "../context/AuthContext";

import Header from "../components/Header";
import Footer from "../components/Footer";
import ChatButton from "../components/ChatButton";
import IndiceFlotanteTemas from "../components/IndiceFlotanteTemas";
import BotonCrearTema from "../components/BotonCrearTema";

import imagen2 from "../assets/boton2.png";
import imagen4 from "../assets/banner1.png";
import imagen5 from "../assets/banner2.png";
import imagen6 from "../assets/banner3.png";

export default function Home() {
  const temasContext = useContext(TemasContext);
  const authContext = useContext(AuthContext);

  if (!temasContext) return null;

  const { temas } = temasContext;
  const isAuthenticated = authContext?.isAuthenticated ?? false;

  return (
    <div className="flex flex-col min-h-screen bg-gray-100 font-sans">
      <Header />

      <main className="flex-grow">
        {isAuthenticated && (
          <div className="max-w-4xl mx-auto mt-6 px-4 flex justify-end">
            <BotonCrearTema />
          </div>
        )}

        <div className="max-w-4xl mx-4 sm:mx-auto mt-6 rounded-xl overflow-hidden shadow">
          <Swiper
            modules={[Pagination, Autoplay]}
            pagination={{ clickable: true }}
            autoplay={{ delay: 7000, disableOnInteraction: false }}
            loop
          >
            {[imagen4, imagen5, imagen6].map((img, index) => (
              <SwiperSlide key={index}>
                <img src={img} alt={`Banner ${index + 1}`} className="w-full h-48 sm:h-64 md:h-80 object-cover" />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className="max-w-5xl mx-auto mt-8 px-4">
          <div className="bg-white rounded-xl shadow-md overflow-hidden max-w-md mx-auto">
            <img src={imagen2} alt="Temas" className="h-36 sm:h-40 w-full object-cover" />
            <div className="p-4 text-center">
              <Link to="/temas" className="inline-block w-full sm:w-auto bg-[#aa0000] text-white px-4 py-2 rounded-full hover:bg-[#555555] transition-colors text-sm sm:text-base">
                {"Click aqu\u00ed para ver los M\u00f3dulos de Aprendizaje"}
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto mt-12 mb-8 px-4">
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border-l-4 border-[#081E48]">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 text-center">Sobre este Proyecto</h2>
            <p className="text-gray-700 text-center leading-relaxed">
              {"Este es un "}<span className="font-semibold text-[#081E48]">{"Proyecto Final de Graduaci\u00f3n"}</span>{" desarrollado como una colaboraci\u00f3n entre la "}
              <span className="font-semibold">Escuela de Ciencias del Movimiento Humano Y Calidad de Vida</span>{" y la "}
              <span className="font-semibold">{"Escuela de Inform\u00e1tica"}</span>{", ambas de la "}
              <span className="font-semibold">Universidad Nacional de Costa Rica</span>.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-gray-600">
              <span>UNA</span><span>•</span><span>CIEMHCAVI</span><span>•</span><span>ESCINF</span>
            </div>
          </div>
        </div>
      </main>

      <Link
        to={isAuthenticated ? "/gestionar-usuarios" : "/login"}
        className="fixed top-1/2 left-0 -translate-y-1/2 bg-[#aa0000] text-white px-3 sm:px-4 py-2 rounded-r-lg shadow-lg hover:bg-[#555555] transition-all z-40"
        title={isAuthenticated ? "Gestionar usuarios" : "Iniciar sesi\u00f3n / Configuraci\u00f3n"}
      >
        {isAuthenticated ? "\u{1F465}" : "\u2699\uFE0F"}
      </Link>

      <IndiceFlotanteTemas />
      <ChatButton />
      <Footer />
    </div>
  );
}
