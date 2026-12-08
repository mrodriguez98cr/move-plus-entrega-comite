import React from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  titulo?: string;
  children: React.ReactNode;
}

export default function Modal({
  isOpen,
  onClose,
  titulo,
  children,
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Contenedor */}
      <div className="relative bg-white w-full max-w-5xl mx-3 sm:mx-4 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-8 py-4 sm:py-5 border-b">
          <h2 className="text-lg sm:text-2xl font-bold text-[#081E48] break-words">
            {titulo}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-4 sm:py-6">
          {children}
        </div>
      </div>
    </div>
  );
}
