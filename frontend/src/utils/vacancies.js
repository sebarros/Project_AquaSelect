/**
 * Convierte tanto el formato antiguo (texto separado por saltos de línea)
 * como el formato nuevo (arreglo de textos) en un arreglo normalizado.
 */
export function normalizarListaVacante(valor) {
  const elementos = Array.isArray(valor)
    ? valor.flatMap((item) => String(item ?? "").split(/\r?\n/))
    : String(valor ?? "").split(/\r?\n/);

  return elementos.map((item) => item.trim()).filter(Boolean);
}

/** Garantiza que los tres campos detallados de una vacante sean arreglos. */
export function normalizarVacante(vacante) {
  return {
    ...vacante,
    cupos: Number.isInteger(Number(vacante.cupos)) && Number(vacante.cupos) > 0
      ? Number(vacante.cupos)
      : 1,
    responsabilidades: normalizarListaVacante(vacante.responsabilidades),
    requisitos: normalizarListaVacante(vacante.requisitos),
    beneficios: normalizarListaVacante(vacante.beneficios)
  };
}

/** Normaliza una colección de vacantes recuperada del almacenamiento local. */
export function normalizarVacantes(vacantes) {
  if (!Array.isArray(vacantes)) return [];
  return vacantes
    .filter((vacante) => vacante && typeof vacante === "object")
    .map(normalizarVacante);
}

/** Adapta un arreglo para mostrarlo dentro de un textarea al editar. */
export function listaVacanteATextarea(valor) {
  return normalizarListaVacante(valor).join("\n");
}

/** Adapta el texto de un textarea al modelo de datos basado en arreglos. */
export function textareaAListaVacante(valor) {
  return normalizarListaVacante(valor);
}
