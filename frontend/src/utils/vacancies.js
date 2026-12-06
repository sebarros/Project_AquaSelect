

export function normalizarListaVacante(valor) {
  const elementos = Array.isArray(valor)
    ? valor.flatMap((item) => String(item ?? "").split(/\r?\n/))
    : String(valor ?? "").split(/\r?\n/);

  return elementos.map((item) => item.trim()).filter(Boolean);
}

 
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

 
export function normalizarVacantes(vacantes) {
  if (!Array.isArray(vacantes)) return [];
  return vacantes
    .filter((vacante) => vacante && typeof vacante === "object")
    .map(normalizarVacante);
}

 
export function listaVacanteATextarea(valor) {
  return normalizarListaVacante(valor).join("\n");
}

 
export function textareaAListaVacante(valor) {
  return normalizarListaVacante(valor);
}
