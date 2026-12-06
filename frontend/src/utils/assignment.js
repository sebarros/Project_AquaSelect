

export function asignarEvaluador(evaluadores, solicitudes) {
  if (!evaluadores?.length) return null;
  const carga = new Map(evaluadores.map((nombre) => [nombre, 0]));
  solicitudes.forEach((s) => {
    if (s.estado !== "Finalizada" && carga.has(s.responsable)) {
      carga.set(s.responsable, carga.get(s.responsable) + 1);
    }
  });
  return evaluadores.reduce((mejor, actual) => (carga.get(actual) < carga.get(mejor) ? actual : mejor));
}
