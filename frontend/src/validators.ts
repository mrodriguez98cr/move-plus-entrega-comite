// validators.ts - Funciones de validación reutilizables

import { PROVEEDORES_VIDEO } from "./constants";

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Valida que una URL sea válida
 */
export const validarURL = (url: string): ValidationResult => {
  if (!url.trim()) {
    return { isValid: false, error: "La URL es obligatoria" };
  }
  
  if (!url.match(/^https?:\/\/.+/)) {
    return { isValid: false, error: "Debe ser una URL válida (http:// o https://)" };
  }
  
  return { isValid: true };
};

/**
 * Valida que una URL de video sea de un proveedor permitido
 */
export const validarURLVideo = (url: string): ValidationResult => {
  const urlResult = validarURL(url);
  if (!urlResult.isValid) return urlResult;
  
  const proveedoresPermitidos = ["youtube.com", "youtu.be", "vimeo.com"];
  const esSeguro = proveedoresPermitidos.some(proveedor => url.includes(proveedor));
  
  if (!esSeguro) {
    return { 
      isValid: false, 
      error: "Solo se permiten videos de YouTube o Vimeo" 
    };
  }
  
  return { isValid: true };
};

/**
 * Valida un texto con límite de caracteres
 */
export const validarTexto = (
  texto: string, 
  minLength: number = 1, 
  maxLength: number = 500,
  nombre: string = "El campo"
): ValidationResult => {
  const textoLimpio = texto.trim();
  
  if (textoLimpio.length < minLength) {
    return { 
      isValid: false, 
      error: `${nombre} es obligatorio` 
    };
  }
  
  if (textoLimpio.length > maxLength) {
    return { 
      isValid: false, 
      error: `${nombre} es demasiado largo (máx. ${maxLength} caracteres)` 
    };
  }
  
  return { isValid: true };
};

/**
 * Obtiene el nombre de archivo de una URL
 */
export const obtenerNombreArchivo = (url: string): string => {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    return pathname.split("/").pop() || url;
  } catch {
    return url.split("/").pop() || url;
  }
};

/**
 * Obtiene la extensión de un archivo
 */
export const obtenerExtension = (filename: string): string => {
  const extension = filename.split(".").pop()?.toUpperCase();
  return extension || "FILE";
};