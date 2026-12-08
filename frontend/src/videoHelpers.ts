// videoHelpers.ts - Funciones para manejar URLs de video

/**
 * Convierte una URL de YouTube normal a formato embed
 * Soporta múltiples formatos:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID (ya está en formato correcto)
 */
export const convertirYouTubeAEmbed = (url: string): string => {
  try {
    // Si ya está en formato embed, retornarla tal cual
    if (url.includes("/embed/")) {
      return url;
    }

    // Extraer el ID del video de diferentes formatos
    let videoId: string | null = null;

    // Formato: https://www.youtube.com/watch?v=VIDEO_ID
    const watchMatch = url.match(/[?&]v=([^&]+)/);
    if (watchMatch) {
      videoId = watchMatch[1];
    }

    // Formato: https://youtu.be/VIDEO_ID
    const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
    if (shortMatch) {
      videoId = shortMatch[1];
    }

    // Formato: https://www.youtube.com/embed/VIDEO_ID
    const embedMatch = url.match(/youtube\.com\/embed\/([^?&]+)/);
    if (embedMatch) {
      videoId = embedMatch[1];
    }

    // Si encontramos un ID, construir la URL de embed
    if (videoId) {
      // Limpiar cualquier parámetro adicional del ID
      videoId = videoId.split('?')[0].split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }

    // Si no pudimos extraer el ID, retornar la URL original
    return url;
  } catch {
    return url;
  }
};

/**
 * Convierte una URL de Vimeo normal a formato embed
 * Soporta:
 * - https://vimeo.com/VIDEO_ID
 * - https://player.vimeo.com/video/VIDEO_ID (ya está en formato correcto)
 */
export const convertirVimeoAEmbed = (url: string): string => {
  try {
    // Si ya está en formato embed, retornarla tal cual
    if (url.includes("player.vimeo.com")) {
      return url;
    }

    // Formato: https://vimeo.com/VIDEO_ID
    const match = url.match(/vimeo\.com\/(\d+)/);
    if (match) {
      const videoId = match[1];
      return `https://player.vimeo.com/video/${videoId}`;
    }

    return url;
  } catch {
    return url;
  }
};

/**
 * Convierte cualquier URL de video a formato embed
 */
export const convertirAEmbed = (url: string): string => {
  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    return convertirYouTubeAEmbed(url);
  }
  
  if (url.includes("vimeo.com")) {
    return convertirVimeoAEmbed(url);
  }

  return url;
};

/**
 * Detecta el proveedor del video
 */
export const detectarProveedor = (url: string): "youtube" | "vimeo" | "otro" => {
  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    return "youtube";
  }
  
  if (url.includes("vimeo.com")) {
    return "vimeo";
  }

  return "otro";
};

