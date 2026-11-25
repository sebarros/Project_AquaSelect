// Cliente HTTP único del frontend: agrega el token, convierte errores y avisa cuando la sesión expira.
const BASE = import.meta.env?.VITE_API_URL ?? "";
const CLAVE_TOKEN = "aquaselect_token";

export class ApiError extends Error {
  constructor(status, mensaje, datos = null) {
    super(mensaje);
    this.name = "ApiError";
    this.status = status;
    this.datos = datos;
  }
}

// El token vive en sessionStorage: se borra al cerrar la pestaña y no se comparte entre pestañas.
// (Alternativa más estricta: cookie httpOnly emitida por el backend; requiere cambios en el servidor.)
export const sesion = {
  obtener() {
    try {
      return sessionStorage.getItem(CLAVE_TOKEN);
    } catch {
      return null;
    }
  },
  guardar(token) {
    try {
      sessionStorage.setItem(CLAVE_TOKEN, token);
    } catch {
      /* sin almacenamiento disponible: la sesión dura solo mientras la página siga abierta */
    }
  },
  borrar() {
    try {
      sessionStorage.removeItem(CLAVE_TOKEN);
    } catch {
      /* nada que borrar */
    }
  }
};

let alExpirar = null;
/** Registra qué hacer cuando el servidor responde 401 a una petición con sesión. */
export function configurarAlExpirar(callback) {
  alExpirar = callback;
}

const MENSAJES = {
  400: "Revisa los datos ingresados.",
  401: "Tu sesión no es válida. Inicia sesión nuevamente.",
  403: "No tienes permiso para realizar esta acción.",
  404: "No se encontró lo solicitado.",
  413: "El archivo es demasiado grande.",
  429: "Hay demasiadas solicitudes. Espera un momento e intenta de nuevo.",
  503: "El servicio no está disponible por ahora."
};

function construirUrl(ruta) {
  const origen = BASE || globalThis.location?.origin || "http://localhost";
  return new URL(ruta, origen).toString();
}

/**
 * @param {string} ruta  por ejemplo "/api/auth/login"
 * @param {{metodo?: string, json?: any, formData?: FormData, auth?: boolean, tipo?: "json"|"blob"}} opciones
 */
export async function api(ruta, { metodo = "GET", json, formData, auth = true, tipo = "json" } = {}) {
  const headers = {};
  const token = sesion.obtener();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let body;
  if (formData) {
    body = formData; // el navegador agrega el Content-Type con el boundary
  } else if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }

  let respuesta;
  try {
    respuesta = await fetch(construirUrl(ruta), { method: metodo, headers, body });
  } catch {
    throw new ApiError(0, "No se pudo conectar con el servidor. Revisa tu conexión e intenta nuevamente.");
  }

  if (!respuesta.ok) {
    const datos = await respuesta.json().catch(() => null);
    if (respuesta.status === 401 && auth && token) {
      sesion.borrar();
      alExpirar?.();
    }
    const mensaje = datos?.error || MENSAJES[respuesta.status] || "Ocurrió un error inesperado en el servidor.";
    throw new ApiError(respuesta.status, mensaje, datos);
  }

  if (respuesta.status === 204) return null;
  return tipo === "blob" ? respuesta.blob() : respuesta.json();
}
