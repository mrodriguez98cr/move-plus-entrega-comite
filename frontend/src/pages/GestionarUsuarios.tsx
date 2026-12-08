import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { API_URL } from "../api/config";
import Swal from "sweetalert2";

interface Usuario {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  is_staff: boolean;
}

export default function GestionarUsuarios() {
  const alert = (message: string) => {
    const isError = message.includes('âŒ') || message.startsWith('Error');
    void Swal.fire({
      icon: isError ? 'error' : 'success',
      title: isError ? 'OcurriÃ³ un error' : 'Listo',
      text: message.replace(/[âœ…âŒ]/g, '').trim(),
      confirmButtonColor: '#aa0000',
    });
  };
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalEditarAbierto, setModalEditarAbierto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null);
  const [busqueda, setBusqueda] = useState("");
  
  // Formulario
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [isStaff, setIsStaff] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      const token = localStorage.getItem('access_token');
      
      const res = await fetch(`${API_URL}/api/auth/usuarios/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setUsuarios(data);
      }
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    } finally {
      setCargando(false);
    }
  };

  const handleCrearUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('access_token');
      
      const res = await fetch(`${API_URL}/api/auth/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          username,
          email,
          first_name: firstName,
          last_name: lastName,
          password,
          is_staff: isStaff,
        }),
      });

      if (res.ok) {
        alert('✅ Usuario creado con éxito');
        setModalAbierto(false);
        limpiarFormulario();
        cargarUsuarios();
      } else {
        const error = await res.json();
        alert(`❌ Error: ${error.error || JSON.stringify(error)}`);
      }
    } catch (error) {
      console.error('Error al crear usuario:', error);
      alert('❌ Error al crear usuario');
    }
  };

  const handleEditarUsuario = (usuario: Usuario) => {
    setUsuarioEditando(usuario);
    setUsername(usuario.username);
    setEmail(usuario.email);
    setFirstName(usuario.first_name);
    setLastName(usuario.last_name);
    setIsStaff(usuario.is_staff);
    setPassword("");
    setModalEditarAbierto(true);
  };

  const handleActualizarUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!usuarioEditando) return;
    
    try {
      const token = localStorage.getItem('access_token');
      
      const payload: any = {
        username,
        email,
        first_name: firstName,
        last_name: lastName,
        is_staff: isStaff,
      };
      
      if (password && password.trim() !== "") {
        payload.password = password;
      }
      
      const res = await fetch(`${API_URL}/api/auth/usuarios/${usuarioEditando.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert('✅ Usuario actualizado con éxito');
        setModalEditarAbierto(false);
        setUsuarioEditando(null);
        limpiarFormulario();
        cargarUsuarios();
      } else {
        const error = await res.json();
        alert(`❌ Error: ${error.error || JSON.stringify(error)}`);
      }
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      alert('❌ Error al actualizar usuario');
    }
  };

  const handleEliminarUsuario = async (usuario: Usuario) => {
    if (!window.confirm(`¿Estás seguro de eliminar al usuario "${usuario.username}"?`)) {
      return;
    }
    
    try {
      const token = localStorage.getItem('access_token');
      
      const res = await fetch(`${API_URL}/api/auth/usuarios/${usuario.id}/delete/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (res.ok) {
        alert('✅ Usuario eliminado con éxito');
        cargarUsuarios();
      } else {
        const error = await res.json();
        alert(`❌ Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      alert('❌ Error al eliminar usuario');
    }
  };

  const handleResetPassword = async (usuario: Usuario) => {
    const newPassword = prompt(`Ingresa la nueva contraseña para "${usuario.username}":`);
    
    if (!newPassword) return;
    
    if (newPassword.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    
    try {
      const token = localStorage.getItem('access_token');
      
      const res = await fetch(`${API_URL}/api/auth/usuarios/${usuario.id}/reset-password/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ new_password: newPassword }),
      });

      if (res.ok) {
        alert('✅ Contraseña actualizada con éxito');
      } else {
        const error = await res.json();
        alert(`❌ Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error al resetear contraseña:', error);
      alert('❌ Error al resetear contraseña');
    }
  };

  const handleEliminarUsuarioSweet = async (usuario: Usuario) => {
    const result = await Swal.fire({
      title: 'Eliminar usuario',
      text: `Se eliminar\u00e1 a ${usuario.username} de forma permanente.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'S\u00ed, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
    });
    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_URL}/api/auth/usuarios/${usuario.id}/delete/`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error((await response.json()).error || 'No se pudo eliminar el usuario.');
      await Swal.fire({ icon: 'success', title: 'Usuario eliminado', confirmButtonColor: '#aa0000' });
      cargarUsuarios();
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'No se pudo eliminar', text: error instanceof Error ? error.message : 'Intenta nuevamente.', confirmButtonColor: '#aa0000' });
    }
  };

  const handleResetPasswordSweet = async (usuario: Usuario) => {
    const result = await Swal.fire({
      title: `Nueva contrase\u00f1a para ${usuario.username}`,
      input: 'password',
      inputLabel: 'Contrase\u00f1a nueva',
      inputPlaceholder: 'M\u00ednimo 8 caracteres',
      inputAttributes: { minlength: '8', autocapitalize: 'off', autocorrect: 'off' },
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#aa0000',
      inputValidator: (value) => (!value || value.length < 8 ? 'La contrase\u00f1a debe tener al menos 8 caracteres.' : undefined),
    });
    if (!result.isConfirmed || !result.value) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_URL}/api/auth/usuarios/${usuario.id}/reset-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ new_password: result.value }),
      });
      if (!response.ok) throw new Error((await response.json()).error || 'No se pudo actualizar la contrase\u00f1a.');
      await Swal.fire({ icon: 'success', title: 'Contrase\u00f1a actualizada', confirmButtonColor: '#aa0000' });
    } catch (error) {
      await Swal.fire({ icon: 'error', title: 'No se pudo actualizar', text: error instanceof Error ? error.message : 'Intenta nuevamente.', confirmButtonColor: '#aa0000' });
    }
  };

  const limpiarFormulario = () => {
    setUsername("");
    setEmail("");
    setFirstName("");
    setLastName("");
    setPassword("");
    setIsStaff(false);
  };

  const usuariosFiltrados = usuarios.filter((usuario) => {
    const texto = `${usuario.username} ${usuario.email} ${usuario.first_name} ${usuario.last_name}`.toLowerCase();
    return texto.includes(busqueda.toLowerCase().trim());
  });

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#009EE2] mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Cargando usuarios...</p>
        </div>

        <div className="mb-4 flex flex-col gap-3 rounded-lg bg-white p-4 shadow sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600">{usuarios.length} usuarios · {usuarios.filter((usuario) => usuario.is_active).length} activos</p>
          <input type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar por usuario, nombre o correo" className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#009EE2] sm:max-w-sm" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Header />
      
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header con botón */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#081E48]">👥 Gestionar Usuarios</h1>
          <button
            onClick={() => setModalAbierto(true)}
            className="w-full sm:w-auto bg-[#aa0000] text-white px-6 py-2 rounded-lg hover:bg-[#555555] transition-colors"
          >
            + Crear Usuario
          </button>
        </div>

        {/* Alerta de sin usuarios */}
        {usuarios.length === 0 && !cargando && (
          <div className="mb-6 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
            <p className="text-yellow-800 text-sm">
              ⚠️ No se muestran usuarios visibles. Esto puede deberse a que 
              <strong> no tienes permisos de administrador</strong> para verlos.
            </p>
          </div>
        )}

        {/* Tabla responsive */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Vista de tabla para pantallas grandes */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuario</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {usuariosFiltrados.map((usuario) => (
                  <tr key={usuario.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-medium">{usuario.username}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{usuario.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {usuario.first_name} {usuario.last_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        usuario.is_staff 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {usuario.is_staff ? 'Admin' : 'Usuario'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        usuario.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {usuario.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEditarUsuario(usuario)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600"
                          title="Editar usuario"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleResetPasswordSweet(usuario)}
                          className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                          title="Resetear contraseña"
                        >
                          🔑
                        </button>
                        <button
                          onClick={() => handleEliminarUsuarioSweet(usuario)}
                          className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                          title="Eliminar usuario"
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Vista de tarjetas para móviles y tablets */}
          <div className="lg:hidden divide-y divide-gray-200">
            {usuariosFiltrados.map((usuario) => (
              <div key={usuario.id} className="p-4 hover:bg-gray-50">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-900">{usuario.username}</p>
                      <p className="text-sm text-gray-600">{usuario.email}</p>
                    </div>
                    <div className="flex gap-1">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        usuario.is_staff 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {usuario.is_staff ? 'Admin' : 'Usuario'}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        usuario.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {usuario.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </div>
                  
                  {(usuario.first_name || usuario.last_name) && (
                    <p className="text-sm text-gray-700">
                      {usuario.first_name} {usuario.last_name}
                    </p>
                  )}

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleEditarUsuario(usuario)}
                      className="flex-1 bg-yellow-500 text-white px-3 py-2 rounded text-sm hover:bg-yellow-600"
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleResetPasswordSweet(usuario)}
                      className="flex-1 bg-blue-500 text-white px-3 py-2 rounded text-sm hover:bg-blue-600"
                    >
                      🔑 Reset
                    </button>
                    <button
                      onClick={() => handleEliminarUsuarioSweet(usuario)}
                      className="flex-1 bg-red-500 text-white px-3 py-2 rounded text-sm hover:bg-red-600"
                    >
                      ✕ Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      
      {/* Modal CREAR usuario */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-[#040F24] mb-4">Crear Nuevo Usuario</h2>
            
            <form onSubmit={handleCrearUsuario} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Usuario *
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Apellido
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña *
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                  required
                  minLength={8}
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isStaffCreate"
                  checked={isStaff}
                  onChange={(e) => setIsStaff(e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="isStaffCreate" className="text-sm text-gray-700">
                  ¿Es administrador?
                </label>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalAbierto(false);
                    limpiarFormulario();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#AA0000] text-white px-4 py-2 rounded-lg hover:bg-[#555555]"
                >
                  Crear Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal EDITAR usuario */}
      {modalEditarAbierto && usuarioEditando && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-[#040F24] mb-4">Editar Usuario</h2>
            
            <form onSubmit={handleActualizarUsuario} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Usuario *
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Apellido
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nueva Contraseña (dejar vacío para no cambiar)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009EE2]"
                  placeholder="Dejar vacío para mantener la actual"
                  minLength={8}
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isStaffEdit"
                  checked={isStaff}
                  onChange={(e) => setIsStaff(e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="isStaffEdit" className="text-sm text-gray-700">
                  ¿Es administrador?
                </label>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs text-blue-800">
                  💡 <strong>Nota:</strong> Si cambias el rol de administrador, el usuario perderá o ganará permisos de edición.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalEditarAbierto(false);
                    setUsuarioEditando(null);
                    limpiarFormulario();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#AA0000] text-white px-4 py-2 rounded-lg hover:bg-[#555555]"
                >
                  Actualizar Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Link
  to="/rag/documentos"
  className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
>
  🗄️ Base de Datos Chatbot
</Link>
      
      <Footer />
    </div>
  );
}
