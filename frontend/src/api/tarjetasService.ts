import { API_URL } from "./config";

export interface TarjetaData {
  id?: number;
  orden?: number;
  tema: number;
  titulo: string;
  descripcion: string;
  imagen: string;
  contenido_completo?: string;
  imagenes_adicionales?: string[];
  videos?: string[];
  archivos?: string[];
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  if (token) {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }
  return {
    'Content-Type': 'application/json',
  };
};

export const tarjetasService = {
  // Obtener todas las tarjetas de un tema
  async obtenerPorTema(temaId: number): Promise<TarjetaData[]> {
    try {
      const res = await fetch(`${API_URL}/api/temas/${temaId}/tarjetas/`);
      if (!res.ok) throw new Error("Error al obtener tarjetas");
      return await res.json();
    } catch (error) {
      console.error("Error al obtener tarjetas:", error);
      throw error;
    }
  },

  // Crear una nueva tarjeta
  async crear(tarjeta: Omit<TarjetaData, "id">): Promise<TarjetaData> {
    try {
      const payload = {
        tema: tarjeta.tema,
        titulo: tarjeta.titulo,
        descripcion: tarjeta.descripcion,
        imagen: tarjeta.imagen,
        contenido_completo: tarjeta.contenido_completo || "",
        imagenes_adicionales: tarjeta.imagenes_adicionales || [],
        videos: tarjeta.videos || [],
        archivos: tarjeta.archivos || [],
      };

      const res = await fetch(`${API_URL}/api/tarjetas/`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Debes iniciar sesión para crear tarjetas");
        }
        const errorData = await res.json().catch(() => ({}));
        console.error("❌ Error del servidor:", errorData);
        throw new Error("Error al crear tarjeta");
      }
      
      const data = await res.json();
      return data;
    } catch (error) {
      console.error("Error al crear tarjeta:", error);
      throw error;
    }
  },

  // Actualizar una tarjeta
  async actualizar(id: number, tarjeta: Partial<TarjetaData>): Promise<TarjetaData> {
    try {
      const payload = {
        titulo: tarjeta.titulo,
        descripcion: tarjeta.descripcion,
        imagen: tarjeta.imagen,
        contenido_completo: tarjeta.contenido_completo || "",
        imagenes_adicionales: tarjeta.imagenes_adicionales || [],
        videos: tarjeta.videos || [],
        archivos: tarjeta.archivos || [],
      };

      const res = await fetch(`${API_URL}/api/tarjetas/${id}/`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Debes iniciar sesión para actualizar tarjetas");
        }
        const errorData = await res.json().catch(() => ({}));
        console.error("❌ Error del servidor:", errorData);
        throw new Error("Error al actualizar tarjeta");
      }
      
      const data = await res.json();
      return data;
    } catch (error) {
      console.error("Error al actualizar tarjeta:", error);
      throw error;
    }
  },

  // Eliminar una tarjeta
  async eliminar(id: number): Promise<void> {
    try {
      const res = await fetch(`${API_URL}/api/tarjetas/${id}/`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      
      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Debes iniciar sesión para eliminar tarjetas");
        }
        throw new Error("Error al eliminar tarjeta");
      }
    } catch (error) {
      console.error("Error al eliminar tarjeta:", error);
      throw error;
    }
  },

  async ordenar(temaId: number, ids: number[]): Promise<void> {
    const res = await fetch(`${API_URL}/api/temas/${temaId}/ordenar_tarjetas/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) throw new Error('No se pudo guardar el orden de las tarjetas.');
  },
};
