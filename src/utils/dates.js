// Fecha de hoy en formato YYYY-MM-DD usando la hora LOCAL del usuario
// (toISOString() usa UTC y en Chile, de noche, devolvería el día siguiente).
export function hoyISO(fecha = new Date()) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
