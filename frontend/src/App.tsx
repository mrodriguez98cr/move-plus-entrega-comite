import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { TemasProvider } from "./context/TemasContext";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";  // ← Nuevo import
import Home from "./pages/Home";
import Login from "./pages/Login";
import RecuperarContrasena from "./pages/RecuperarContrasena";
import TemasNuevos from "./pages/TemasNuevos";
import TemaPage from "./pages/TemaPages";
import CrearTema from "./pages/CrearTema";
import EditarTema from "./pages/EditarTemas";
import GestionarUsuarios from "./pages/GestionarUsuarios";
import PlanEstudios from "./pages/PlanEstudios";
import GestionDocumentosRAG from './components/GestionDocumentosRAG';

function App() {
  return (
    <AuthProvider>
      <TemasProvider>
        <Router>
          <Routes>
            {/* Rutas públicas */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />
            <Route path="/temas" element={<TemasNuevos />} />
            <Route path="/plan-estudios" element={<PlanEstudios />} />
            <Route path="/temas/:ruta" element={<TemaPage />} />
            <Route path="/rag/documentos" element={<GestionDocumentosRAG />} />
            
            {/* Rutas protegidas - requieren autenticación */}
            <Route
              path="/crear-tema"
              element={
                <ProtectedRoute>
                  <CrearTema />
                </ProtectedRoute>
              }
            />
            <Route
              path="/editar-tema/:id"
              element={
                <ProtectedRoute>
                  <EditarTema />
                </ProtectedRoute>
              }
            />
            
            {/* Rutas de administrador - requieren is_staff=True */}
            <Route
              path="/gestionar-usuarios"
              element={
                <AdminRoute>
                  <GestionarUsuarios />
                </AdminRoute>
              }
            />
          </Routes>
        </Router>
      </TemasProvider>
    </AuthProvider>
  );
}

export default App;
