// constants.ts - Constantes de la aplicación

// Límites de caracteres
export const LIMITES = {
  TITULO_TARJETA: {
    MIN: 1,
    MAX: 100,
  },
  DESCRIPCION_TARJETA: {
    MIN: 1,
    MAX: 500,
  },
  TITULO_TEMA: {
    MIN: 1,
    MAX: 150,
  },
  DESCRIPCION_TEMA: {
    MIN: 1,
    MAX: 1000,
  },
} as const;

// Proveedores de video permitidos
export const PROVEEDORES_VIDEO = [
  "youtube.com",
  "youtu.be", 
  "vimeo.com"
] as const;

// Mensajes por defecto
export const MENSAJES = {
  SIN_FOTOS: "No hay fotos agregadas.",
  SIN_VIDEOS: "No hay videos agregados.",
  SIN_ARCHIVOS: "No hay archivos adjuntos.",
  SIN_INTRODUCCION: "Aún no hay introducción para este tema.",
  CONFIRMACION_ELIMINAR: "¿Estás seguro de que deseas eliminar esta tarjeta?",
  TEMA_NO_ENCONTRADO: "El tema que buscas no existe o fue eliminado.",
} as const;

// Colores del tema
export const COLORES = {
  PRIMARIO: "#009EE2",
  SECUNDARIO: "#0088cc",
} as const;

// Tarjeta por defecto
export const TARJETA_DEFAULT = {
  titulo: "Introducción",
  descripcion: "Esta es la tarjeta inicial del tema.",
  imagen: "https://cdn-icons-png.flaticon.com/512/1828/1828911.png",
} as const;

// Placeholder para nueva tarjeta
export const IMAGEN_PLACEHOLDER = "https://cdn-icons-png.flaticon.com/512/2659/2659360.png";