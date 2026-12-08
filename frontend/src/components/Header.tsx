// src/components/Header.tsx
import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Swal from "sweetalert2";
import unaLogo from "../assets/una_logo.png";
import moveLogo from "../assets/move_logo.png";

export default function Header() {
  const authContext = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  // Si no hay contexto de autenticación, mostrar header básico
  if (!authContext) {
    return (
      <header className="bg-[#009EE2] text-white flex justify-between items-center px-4 sm:px-6 py-3">
        <div className="flex items-center gap-2 sm:gap-4">
          <a href="/">
            <img src={moveLogo} alt="MOVE+" className="h-8 sm:h-10 cursor-pointer" />
          </a>
        </div>
        
        <a href="https://www.una.ac.cr" target="_blank" rel="noopener noreferrer">
          <img src={unaLogo} alt="UNA" className="h-8 sm:h-10 cursor-pointer" />
        </a>
      </header>
    );
  }

  const { user, isAuthenticated, logout } = authContext;

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: '¿Cerrar sesión?',
      text: 'Tendrás que iniciar sesión nuevamente para administrar contenido.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, cerrar sesión',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#aa0000',
    });
    if (!result.isConfirmed) return;
    await logout();
    navigate("/");
    setMenuAbierto(false);
  };

  return (
    <header className="bg-[#081E48] text-white">
      <div className="flex justify-between items-center px-4 sm:px-6 py-3">
        {/* Logo izquierdo */}
        <div className="flex items-center gap-2 sm:gap-4">
          <Link to={isAuthenticated ? "/" : "/"}>
            <img src={moveLogo} alt="MOVE+" className="h-8 sm:h-10 cursor-pointer" />
          </Link>
        </div>

        {/* Desktop Navigation - Hidden on mobile */}
        {isAuthenticated && (
          <div className="hidden lg:flex items-center gap-6">
            {/* Navegación */}
            <nav className="flex items-center gap-4">
              <Link
                to="/temas"
                className="text-white hover:text-gray-200 transition-colors font-medium"
              >
                Módulos de Aprendizaje
              </Link>
            </nav>

            {/* Separador */}
            <div className="h-8 w-px bg-white/30"></div>

            {/* Info del usuario */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium">
                  {user?.first_name && user?.last_name 
                    ? `${user.first_name} ${user.last_name}`
                    : user?.username}
                </p>
                <p className="text-xs text-white/80">{user?.email}</p>
              </div>

              {/* Botón de logout */}
              <button
                onClick={handleLogout}
                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                title="Cerrar sesión"
              >
                Salir
              </button>
            </div>
          </div>
        )}

        {/* Mobile Menu Button */}
        {isAuthenticated && (
          <button
            onClick={() => setMenuAbierto(!menuAbierto)}
            className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Menú"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {menuAbierto ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        )}
        
        {/* Logo derecho - Hidden on mobile when authenticated */}
        <a 
          href="https://www.una.ac.cr" 
          target="_blank" 
          rel="noopener noreferrer"
          className={isAuthenticated ? "hidden lg:block" : ""}
        >
          <img src={unaLogo} alt="UNA" className="h-8 sm:h-10 cursor-pointer" />
        </a>
      </div>

      {/* Mobile Menu Dropdown */}
      {isAuthenticated && menuAbierto && (
        <div className="lg:hidden bg-[#0a2555] border-t border-white/10">
          <div className="px-4 py-3 space-y-3">
            {/* Usuario info */}
            <div className="pb-3 border-b border-white/10">
              <p className="text-sm font-medium">
                {user?.first_name && user?.last_name 
                  ? `${user.first_name} ${user.last_name}`
                  : user?.username}
              </p>
              <p className="text-xs text-white/80 mt-1">{user?.email}</p>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-2">
              <Link
                to="/temas"
                className="block py-2 px-3 rounded-lg hover:bg-white/10 transition-colors"
                onClick={() => setMenuAbierto(false)}
              >
                 Módulos de Aprendizaje
              </Link>
            </nav>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="w-full bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium mt-2"
            >
              Cerrar Sesión
            </button>

            {/* UNA Logo en mobile menu */}
            <div className="pt-3 border-t border-white/10 flex justify-center">
              <a href="https://www.una.ac.cr" target="_blank" rel="noopener noreferrer">
                <img src={unaLogo} alt="UNA" className="h-8 cursor-pointer" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
