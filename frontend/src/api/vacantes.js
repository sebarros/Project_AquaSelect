import { api } from "./http";
import { normalizarVacante, normalizarVacantes } from "../utils/vacancies";

// Portal público: solo ofertas publicadas, sin iniciar sesión.
export async function listarVacantesPublicas() {
  return normalizarVacantes(await api("/api/vacancies/public", { auth: false }));
}

// Panel interno: todas las ofertas (borradores y cerradas incluidas). Requiere sesión de analista.
export async function listarVacantes() {
  return normalizarVacantes(await api("/api/vacancies"));
}

function aPayload(vacante) {
  const { postulaciones: _postulaciones, ...datos } = normalizarVacante(vacante);
  return { ...datos, cupos: Math.max(1, Number(datos.cupos) || 1) };
}

export async function crearVacante(vacante) {
  return normalizarVacante(await api("/api/vacancies", { metodo: "POST", json: aPayload(vacante) }));
}

export async function actualizarVacante(vacante) {
  return normalizarVacante(
    await api(`/api/vacancies/${vacante.id}`, { metodo: "PUT", json: aPayload(vacante) })
  );
}

export async function eliminarVacanteApi(id) {
  await api(`/api/vacancies/${id}`, { metodo: "DELETE" });
}
