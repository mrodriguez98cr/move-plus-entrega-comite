// src/components/IndiceFlotanteTemas.tsx
import React, { useState, useContext } from "react";
import { FaListUl, FaTimes } from "react-icons/fa";
import { TemasContext } from "../context/TemasContext";
import { Link } from "react-router-dom";

const ListIcon = FaListUl as React.ComponentType<{ size?: number }>;
const CloseIcon = FaTimes as React.ComponentType<{ className?: string }>;

export default function IndiceFlotanteTemas() {
  const [abierto, setAbierto] = useState(false);
  const context = useContext(TemasContext);

  if (!context) return null; // seguridad si no hay provider
  const { temas } = context;

  return (
    <>
<button
  onClick={() => setAbierto(!abierto)}
  className="fixed right-3 bottom-20 sm:right-6 sm:bottom-24 z-50 bg-[#AA0000] text-white rounded-full p-3 shadow-lg hover:bg-[#555555] transition duration-300 w-12 h-12 flex items-center justify-center"
  title="Índice de temas"
>
  <ListIcon size={20} />
</button>

      {abierto && (
        <div className="fixed inset-x-4 bottom-36 top-auto max-h-[60vh] sm:inset-x-auto sm:top-20 sm:right-6 sm:bottom-auto sm:w-80 bg-white shadow-lg z-50 p-4 overflow-y-auto border-l border-gray-200 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-[#081E48] font-bold text-lg">Índice de Temas</h2>
            <button onClick={() => setAbierto(false)}>
              <CloseIcon className="text-gray-600 hover:text-red-500" />
            </button>
          </div>
          <ul className="space-y-2">
            {temas.map((tema) => (
              <li key={tema.id || tema.titulo}>
                <Link
                  to={`/temas/${tema.ruta}`}
                  className="text-gray-700 hover:text-[#081E48] font-medium"
                  onClick={() => setAbierto(false)}
                >
                  • {tema.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
