// src/api/config.ts
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';


// Headers por defecto
export const defaultHeaders = {
  'Content-Type': 'application/json',
};

// Helper para manejar respuestas de la API
export async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Error: ${response.status} ${response.statusText}`);
  }
  
  // Si es un DELETE exitoso sin contenido
  if (response.status === 204) {
    return {} as T;
  }
  
  return response.json();
}

// Helper para hacer peticiones GET
export async function apiGet<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'GET',
    headers: defaultHeaders,
  });
  return handleApiResponse<T>(response);
}

// Helper para hacer peticiones POST
export async function apiPost<T>(endpoint: string, data: any): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: defaultHeaders,
    body: JSON.stringify(data),
  });
  return handleApiResponse<T>(response);
}

// Helper para hacer peticiones PATCH
export async function apiPatch<T>(endpoint: string, data: any): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'PATCH',
    headers: defaultHeaders,
    body: JSON.stringify(data),
  });
  return handleApiResponse<T>(response);
}

// Helper para hacer peticiones PUT
export async function apiPut<T>(endpoint: string, data: any): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'PUT',
    headers: defaultHeaders,
    body: JSON.stringify(data),
  });
  return handleApiResponse<T>(response);
}

// Helper para hacer peticiones DELETE
export async function apiDelete(endpoint: string): Promise<void> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'DELETE',
    headers: defaultHeaders,
  });
  await handleApiResponse(response);
}