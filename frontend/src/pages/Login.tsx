import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { AuthContext } from "../context/AuthContext";
import logoUNA from "../assets/Logo-UNA-Rojo.png";

export default function Login() {
  const [username, setUsername] = useState(""); // ← cambiado
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);

  if (!authContext) return null;
  const { login, isAuthenticated } = authContext;

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/temas");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(username, password); // ← cambiado a username
      navigate("/temas");
    } catch (err) {
      setError(err.message || "Error al iniciar sesión. Verifica tus credenciales.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Header />

      {/* Contenido principal */}
      <div className="flex flex-grow items-center justify-center px-4 py-8 sm:py-10">
        <div className="flex bg-white shadow-lg rounded-2xl max-w-sm w-full md:max-w-md">
          <div className="w-full p-5 sm:p-8 flex flex-col justify-center">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <img src={logoUNA} alt="Logo Universidad" className="h-20 sm:h-28 w-auto" />
            </div>

            {/* Título */}
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-6">
              Iniciar Sesión
            </h2>

            {/* Error message */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600 text-center">{error}</p>
              </div>
            )}

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Usuario */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Usuario
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#009EE2] focus:outline-none disabled:bg-gray-100"
                  placeholder="Nombre de usuario"
                />
              </div>

              {/* Contraseña */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#009EE2] focus:outline-none disabled:bg-gray-100"
                  placeholder="********"
                />
              </div>

              {/* Botón */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#aa0000] text-white py-2 rounded-lg hover:bg-[#555555] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? "Iniciando sesión..." : "Entrar"}
              </button>
            </form>

            {/* Enlace extra */}
            <p className="text-center text-sm text-gray-500 mt-4">
              ¿Olvidaste tu contraseña?{" "}
              <Link to="/recuperar-contrasena" className="text-[#aa0000] hover:underline">
                Recuperar
              </Link>
            </p>
          </div>
        </div>
      </div>



      {/* Footer fijo abajo */}
      <Footer />
    </div>
  );
}
