// Id incremental simple para los datos simulados (en la etapa Full Stack lo asigna la base de datos).
export function siguienteId(items) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}
