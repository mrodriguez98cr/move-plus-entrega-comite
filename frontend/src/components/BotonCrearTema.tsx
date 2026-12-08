import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function BotonCrearTema() {
  const authContext = useContext(AuthContext);

  if (!authContext?.isAuthenticated) return null;

  return (
    <Link
      to="/crear-tema"
      className="inline-flex items-center gap-2 bg-[#aa0000] text-white px-6 py-3 rounded-lg hover:bg-[#880000] transition-colors font-medium"
    >
      <span className="text-xl">+</span>
      Crear Nuevo Módulo de Aprendizaje
    </Link>
  );
}
