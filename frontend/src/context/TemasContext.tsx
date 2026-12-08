import React, { createContext, useState, useEffect, ReactNode } from "react";
import { API_URL } from "../api/config";

export interface Tarjeta {
  id?: number;
  titulo: string;
  descripcion: string;
  imagen: string;
  tema?: number;
}

export interface Galeria {
  fotos: string[];
  videos: string[];
  archivos: string[];
}

export interface Tema {
  id: number;
  orden: number;
  titulo: string;
  descripcion: string;
  imagen: string;
  ruta: string;
  introduccion?: string;
  referencias_bibliograficas?: string;
  tarjetas?: Tarjeta[];
  galeria?: Galeria;
  fotos?: string[];
  videos?: string[];
  archivos?: string[];
}

interface TemasContextType {
  temas: Tema[];
  agregarTema: (tema: Omit<Tema, "id" | "ruta" | "orden">) => Promise<Tema>;
  editarTema: (id: number, tema: Partial<Tema>) => Promise<Tema>;
  eliminarTema: (id: number) => Promise<void>;
  obtenerTema: (id: number) => Promise<Tema | null>;
  cargarTemas: () => Promise<void>;
  ordenarTemas: (ids: number[]) => Promise<void>;
  cargando: boolean;
}

export const TemasContext = createContext<TemasContextType | undefined>(undefined);

export function TemasProvider({ children }: { children: ReactNode }) {
  const [temas, setTemas] = useState<Tema[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarTemas();
  }, []);

  const normalizarTema = (tema: any): Tema => ({
    ...tema,
    galeria: {
      fotos: tema.fotos || [],
      videos: tema.videos || [],
      archivos: tema.archivos || []
    }
  });

  const cargarTemas = async () => {
    try {
      setCargando(true);
      const res = await fetch(`${API_URL}/api/temas/`);
      if (!res.ok) throw new Error("Error al cargar temas");
      const data = await res.json();
      
      const temasNormalizados = data.map(normalizarTema);
      
      setTemas(temasNormalizados);
    } catch (error) {
      console.error("Error al cargar temas:", error);
      setTemas([]);
    } finally {
      setCargando(false);
    }
  };

  const agregarTema = async (tema: Omit<Tema, "id" | "ruta" | "orden">) => {
    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error("No estás autenticado. Inicia sesión.");
      }

      const payload = {
        titulo: tema.titulo,
        descripcion: tema.descripcion,
        imagen: tema.imagen,
        introduccion: tema.introduccion || "",
        referencias_bibliograficas: tema.referencias_bibliograficas || "",
        fotos: tema.galeria?.fotos || [],
        videos: tema.galeria?.videos || [],
        archivos: tema.galeria?.archivos || []
      };

      const res = await fetch(`${API_URL}/api/temas/`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
        }
        const errorData = await res.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData));
      }
      
      const temaCreado = normalizarTema(await res.json());
      await cargarTemas();
      return temaCreado;
    } catch (error: any) {
      console.error("Error al agregar tema:", error);
      throw error;
    }
  };

  const editarTema = async (id: number, cambios: Partial<Tema>) => {
    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error("No estás autenticado. Inicia sesión.");
      }

      const payload: any = {};
      
      if (cambios.titulo !== undefined) payload.titulo = cambios.titulo;
      if (cambios.descripcion !== undefined) payload.descripcion = cambios.descripcion;
      if (cambios.imagen !== undefined) payload.imagen = cambios.imagen;
      if (cambios.introduccion !== undefined) payload.introduccion = cambios.introduccion;
      if (cambios.referencias_bibliograficas !== undefined) payload.referencias_bibliograficas = cambios.referencias_bibliograficas;
      
      if (cambios.galeria) {
        payload.fotos = cambios.galeria.fotos || [];
        payload.videos = cambios.galeria.videos || [];
        payload.archivos = cambios.galeria.archivos || [];
      }

      const res = await fetch(`${API_URL}/api/temas/${id}/`, {
        method: "PATCH",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
        }
        const errorData = await res.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData));
      }
      
      const temaActualizado = normalizarTema(await res.json());
      await cargarTemas();
      return temaActualizado;
    } catch (error: any) {
      console.error("Error al editar tema:", error);
      throw error;
    }
  };

  const eliminarTema = async (id: number) => {
    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error("No estás autenticado. Inicia sesión.");
      }

      const res = await fetch(`${API_URL}/api/temas/${id}/`, {
        method: "DELETE",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
        }
        const errorData = await res.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData));
      }
      
      setTemas(temas.filter(t => t.id !== id));
    } catch (error: any) {
      console.error("Error al eliminar tema:", error);
      throw error;
    }
  };

  const ordenarTemas = async (ids: number[]) => {
    const token = localStorage.getItem('access_token');
    const res = await fetch(`${API_URL}/api/temas/ordenar/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) throw new Error('No se pudo guardar el orden de los temas.');
    await cargarTemas();
  };

  const obtenerTema = async (id: number): Promise<Tema | null> => {
    try {
      const res = await fetch(`${API_URL}/api/temas/${id}/`);
      if (!res.ok) throw new Error("Error al obtener tema");
      
      const data = await res.json();
      return normalizarTema(data);
    } catch (error) {
      console.error("Error al obtener tema:", error);
      return null;
    }
  };

  return (
    <TemasContext.Provider
      value={{
        temas,
        agregarTema,
        editarTema,
        eliminarTema,
        obtenerTema,
        cargarTemas,
        ordenarTemas,
        cargando
      }}
    >
      {children}
    </TemasContext.Provider>
  );
}
