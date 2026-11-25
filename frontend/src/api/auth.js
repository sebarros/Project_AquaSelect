import { api, sesion } from "./http";
import { ANALISTA, EVALUADOR } from "../data/roles";

// El backend usa códigos cortos; la interfaz usa los nombres completos de cada rol.
const ROL_UI = { analista: ANALISTA, evaluador: EVALUADOR };

function aUsuarioUI(usuario) {
  return { nombre: usuario.nombre, correo: usuario.correo, rol: ROL_UI[usuario.rol] ?? usuario.rol };
}

export async function iniciarSesionApi(correo, password) {
  const datos = await api("/api/auth/login", {
    metodo: "POST",
    json: { correo: correo.trim(), password },
    auth: false
  });
  sesion.guardar(datos.token);
  return aUsuarioUI(datos.usuario);
}

/** Recupera al usuario de la sesión guardada (por ejemplo, tras recargar la página). */
export async function obtenerUsuarioActual() {
  const datos = await api("/api/auth/me");
  // Según el backend, /me responde { usuario } o directamente el usuario.
  return aUsuarioUI(datos.usuario ?? datos);
}

export async function cerrarSesionApi() {
  try {
    await api("/api/auth/logout", { metodo: "POST" });
  } catch {
    // Si el servidor no responde igual se cierra la sesión local: el token se descarta de todos modos.
  } finally {
    sesion.borrar();
  }
}
