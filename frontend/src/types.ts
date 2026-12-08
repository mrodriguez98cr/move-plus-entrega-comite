// types.ts - Definiciones de tipos centralizadas

export interface Tarjeta {
  id?: number;
  titulo: string;
  descripcion: string;
  imagen: string;
  tema?: number;
  contenido_completo?: string;
  imagenes_adicionales?: string[];
  videos?: string[];
  archivos?: string[];
}

export interface Galeria {
  fotos?: string[];
  videos?: string[];
  archivos?: string[];
}

export interface Tema {
  id: number;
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

// Tipos para componentes
export type TipoContenido = "fotos" | "videos" | "archivos";

export interface GaleriaSeccionProps {
  titulo: string;
  tipo: TipoContenido;
  items?: string[];
  mensajeVacio?: string;
}
