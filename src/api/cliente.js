import axios from 'axios';

/** URL de la API REST (json-server). Cámbiela aquí si la API está en otro servidor. */
export const API_URL = 'http://localhost:3001';

/**
 * Cliente HTTP único de la aplicación.
 * Todos los servicios usan esta instancia, así la URL, el tiempo de espera
 * y el manejo de errores se configuran en un solo lugar.
 */
const cliente = axios.create({
  baseURL: API_URL,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

/** Convierte cualquier error de Axios en un mensaje claro para el usuario. */
export function mensajeDeError(error) {
  if (error?.mensajeUsuario) return error.mensajeUsuario;
  if (error?.code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder. Inténtalo otra vez.';
  if (!error?.response) return 'No se pudo conectar con el servidor. Verifica que la API esté encendida.';
  const { status } = error.response;
  if (status === 404) return 'El recurso solicitado no existe o fue eliminado.';
  if (status === 400 || status === 422) return 'Los datos enviados no son válidos.';
  if (status >= 500) return 'Ocurrió un error en el servidor. Inténtalo más tarde.';
  return 'Ocurrió un error inesperado.';
}

// Interceptor de respuestas: agrega un mensaje amigable a cada error.
cliente.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    error.mensajeUsuario = mensajeDeError(error);
    return Promise.reject(error);
  }
);

export default cliente;
