// Lógica pura de búsqueda, filtros e indicadores (fácil de probar con Vitest).
const norm = (t) => String(t ?? "").toLowerCase();

export function filtrarCandidatos(candidatos, { busqueda = "", familia = "Todas" } = {}) {
  const texto = norm(busqueda).trim();
  return candidatos.filter((c) => {
    const coincideTexto = !texto || norm(c.nombre).includes(texto) || norm(c.cargo).includes(texto);
    return coincideTexto && (familia === "Todas" || c.familia === familia);
  });
}

export function filtrarSolicitudes(solicitudes, { busqueda = "", estado = "Todos", fechaDesde = "", fechaHasta = "", responsable = "Todos", soloDe = null } = {}) {
  const texto = norm(busqueda).trim();
  return solicitudes.filter((s) => {
    const coincideAsignacion = !soloDe || s.responsable === soloDe;
    const coincideTexto = !texto || norm(s.candidato).includes(texto) || norm(s.cargo).includes(texto);
    const coincideEstado = estado === "Todos" || s.estado === estado;
    const coincideFecha = (!fechaDesde || s.fecha >= fechaDesde) && (!fechaHasta || s.fecha <= fechaHasta);
    const coincideResponsable = responsable === "Todos" || s.responsable === responsable;
    return coincideAsignacion && coincideTexto && coincideEstado && coincideFecha && coincideResponsable;
  });
}

export function calcularIndicadores(candidatos, solicitudes) {
  return {
    candidatos: candidatos.length,
    pendientes: solicitudes.filter((s) => s.estado === "Pendiente").length,
    proceso: solicitudes.filter((s) => s.estado === "En proceso").length,
    finalizadas: solicitudes.filter((s) => s.estado === "Finalizada").length
  };
}

export const formatearId = (id) => String(id).padStart(3, "0");
