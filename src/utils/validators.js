// Validaciones puras de formularios: devuelven un objeto { campo: "mensaje" }.
// Objeto vacío = formulario válido.
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEFONO = /^\+?[\d\s]{8,15}$/;
const vacio = (v) => !String(v ?? "").trim();

export function validarCandidato(f) {
  const e = {};
  if (vacio(f.nombre)) e.nombre = "El nombre es obligatorio.";
  else if (f.nombre.trim().length < 3) e.nombre = "El nombre debe tener al menos 3 caracteres.";
  if (vacio(f.correo)) e.correo = "El correo es obligatorio.";
  else if (!REGEX_CORREO.test(f.correo.trim())) e.correo = "Ingresa un correo válido (ej: nombre@demo.cl).";
  if (vacio(f.telefono)) e.telefono = "El teléfono es obligatorio.";
  else if (!REGEX_TELEFONO.test(f.telefono.trim())) e.telefono = "Teléfono inválido (8 a 15 dígitos, puede incluir +56 y espacios).";
  if (vacio(f.cargo)) e.cargo = "El cargo es obligatorio.";
  if (vacio(f.familia)) e.familia = "La familia de cargo es obligatoria.";
  return e;
}

export function validarSolicitud(f, hoy = new Date().toISOString().slice(0, 10)) {
  const e = {};
  if (!f.candidatoId) e.candidatoId = "Selecciona un candidato.";
  if (vacio(f.cargo)) e.cargo = "El cargo es obligatorio.";
  if (vacio(f.fecha)) e.fecha = "La fecha es obligatoria.";
  else if (f.fecha > hoy) e.fecha = "La fecha de solicitud no puede ser futura.";
  if (vacio(f.responsable)) e.responsable = "Selecciona un responsable.";
  return e;
}

export function validarEvaluacion(f) {
  const e = {};
  if (vacio(f.fechaEvaluacion)) e.fechaEvaluacion = "La fecha de evaluación es obligatoria.";
  if (vacio(f.resultado)) e.resultado = "El resultado general es obligatorio.";
  else if (f.resultado.trim().length < 10) e.resultado = "Describe el resultado con al menos 10 caracteres.";
  if (vacio(f.evaluacion)) e.evaluacion = "Las observaciones son obligatorias.";
  if (!f.estado) e.estado = "Selecciona un estado.";
  return e;
}

export function validarLogin(f) {
  const e = {};
  if (vacio(f.password)) e.password = "Ingresa la contraseña.";
  else if (f.password !== "1234") e.password = "Contraseña incorrecta (en la demo es 1234).";
  return e;
}

export const esValido = (errores) => Object.keys(errores).length === 0;
