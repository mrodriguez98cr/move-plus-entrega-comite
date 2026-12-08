import RedesSociales from "./RedesSociales";

export default function Footer() {
  return (
    <footer className="bg-[#23263D] text-gray-300 text-xs px-4 sm:px-6 py-4">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">

        {/* Columna izquierda */}
        <div className="text-left leading-relaxed w-full md:w-auto">
          <p>© 2025 Ciencias del Movimiento Humano</p>
          <p>
            Todos los derechos reservados.{" "}
            <span className="font-semibold">Universidad Nacional</span>
          </p>
          <p>
            Sitio Web diseñado por{" "}
            <span className="font-semibold">MOVE+</span>
          </p>
        </div>

        {/* Columna derecha */}
        <div className="text-left md:text-right leading-relaxed w-full md:w-auto">
          <p className="font-semibold text-white">Información de Contacto:</p>
          <p className="break-words">
            Correo:{" "}
            <a
              href="mailto:ciemhcavi@una.cr"
              className="text-[#009EE2] hover:underline"
            >
              ciemhcavi@una.cr
            </a>
            <span className="hidden sm:inline">, Tel: </span>
            <span className="block sm:inline">
              Tel:{" "}
              <a href="tel:+50625626930" className="hover:underline">
                2562-6930
              </a>
            </span>
          </p>

          {/* Redes sociales */}
          <div className="mt-2 flex justify-start md:justify-end gap-3">
            <RedesSociales />
          </div>
        </div>

      </div>
    </footer>
  );
}
