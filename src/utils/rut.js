/**
 * Normaliza y valida un RUT chileno usando el dígito verificador módulo 11.
 * Devuelve el RUT en formato 12345678-5 o null si no es válido.
 */
export function normalizarRut(valor) {
  const rutLimpio = String(valor ?? "")
    .replace(/[.\-\s]/g, "")
    .toUpperCase();
  const coincidencia = rutLimpio.match(/^(\d{1,8})([0-9K])$/);
  if (!coincidencia) return null;

  const [, numero, digitoIngresado] = coincidencia;
  let suma = 0;
  let factor = 2;

  for (let indice = numero.length - 1; indice >= 0; indice -= 1) {
    suma += Number(numero[indice]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }

  const resto = 11 - (suma % 11);
  const digitoCalculado = resto === 11 ? "0" : resto === 10 ? "K" : String(resto);
  if (digitoIngresado !== digitoCalculado) return null;

  return `${numero}-${digitoIngresado}`;
}
