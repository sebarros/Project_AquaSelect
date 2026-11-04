import { hoyISO } from "./dates";

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEFONO = /^\+?[\d\s]{8,15}$/;
const vacio = (v) => !String(v ?? "").trim();
const MSG_FECHA_PASADA = "La fecha no puede ser anterior a hoy.";

export function validarCandidato(f) {
  const e = {};
  if (vacio(f.nombre)) e.nombre = "El nombre es obligatorio.";
  else if (f.nombre.trim().length < 3) e.nombre = "El nombre debe tener al menos 3 caracteres.";
  if (vacio(f.correo)) e.correo = "El correo es obligatorio.";
  else if (!REGEX_CORREO.test(f.correo.trim()))
    e.correo = "Ingresa un correo válido (ej: nombre@demo.cl).";
  if (vacio(f.telefono)) e.telefono = "El teléfono es obligatorio.";
  else if (!REGEX_TELEFONO.test(f.telefono.trim()))
    e.telefono = "Teléfono inválido (8 a 15 dígitos, puede incluir +56 y espacios).";
  if (vacio(f.cargo)) e.cargo = "El cargo es obligatorio.";
  if (vacio(f.familia)) e.familia = "La familia de cargo es obligatoria.";
  return e;
}

export function validarSolicitud(f, hoy = hoyISO(), fechaOriginal = "") {
  const e = {};
  if (!f.candidatoId) e.candidatoId = "Selecciona un candidato.";
  if (vacio(f.cargo)) e.cargo = "El cargo es obligatorio.";
  if (vacio(f.familia)) e.familia = "La familia de cargo es obligatoria.";
  if (vacio(f.fecha)) e.fecha = "La fecha es obligatoria.";
  else if (f.fecha < hoy && f.fecha !== fechaOriginal) e.fecha = MSG_FECHA_PASADA;
  if (vacio(f.responsable)) e.responsable = "Selecciona un responsable.";
  return e;
}

export function validarEvaluacion(f, hoy = hoyISO(), fechaOriginal = "") {
  const e = {};
  if (vacio(f.fechaEvaluacion)) e.fechaEvaluacion = "La fecha de evaluación es obligatoria.";
  else if (f.fechaEvaluacion < hoy && f.fechaEvaluacion !== fechaOriginal)
    e.fechaEvaluacion = MSG_FECHA_PASADA;
  if (vacio(f.resultado)) e.resultado = "El resultado general es obligatorio.";
  else if (f.resultado.trim().length < 10)
    e.resultado = "Describe el resultado con al menos 10 caracteres.";
  if (vacio(f.evaluacion)) e.evaluacion = "Las observaciones son obligatorias.";
  if (!f.estado) e.estado = "Selecciona un estado.";
  return e;
}

export const EXPERIENCIAS = ["Sin experiencia (recién egresado/a)", "Menos de 1 año", "1 a 3 años", "3 a 5 años", "Más de 5 años"];
export const DISPONIBILIDADES = ["Inmediata", "En 2 semanas", "En 1 mes", "Más de 1 mes"];
export const MAX_MOTIVACION = 500;

export function validarPostulacion(f) {
  const e = {};
  if (vacio(f.nombre)) e.nombre = "Ingresa tu nombre completo.";
  else if (f.nombre.trim().length < 3) e.nombre = "El nombre debe tener al menos 3 caracteres.";
  if (vacio(f.correo)) e.correo = "Ingresa tu correo electrónico.";
  else if (!REGEX_CORREO.test(f.correo.trim())) e.correo = "Ingresa un correo válido (ej: nombre@correo.com).";
  if (vacio(f.telefono)) e.telefono = "Ingresa tu teléfono de contacto.";
  else if (!REGEX_TELEFONO.test(f.telefono.trim()))
    e.telefono = "Teléfono inválido (8 a 15 dígitos, puede incluir +56 y espacios).";
  if (vacio(f.experiencia)) e.experiencia = "Selecciona tu nivel de experiencia.";
  if (vacio(f.disponibilidad)) e.disponibilidad = "Indica tu disponibilidad para incorporarte.";
  if (!vacio(f.enlace) && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(f.enlace.trim()))
    e.enlace = "Ingresa un enlace válido que empiece con http:// o https://.";
  if (String(f.motivacion ?? "").length > MAX_MOTIVACION)
    e.motivacion = `Máximo ${MAX_MOTIVACION} caracteres.`;
  if (!f.acepta) e.acepta = "Debes aceptar el tratamiento de tus datos para postular.";
  return e;
}

export function validarLogin(f, usuarios = []) {
  const e = {};
  if (vacio(f.correo)) e.correo = "Ingresa tu correo.";
  else if (!REGEX_CORREO.test(f.correo.trim())) e.correo = "Ingresa un correo válido.";
  if (vacio(f.password)) e.password = "Ingresa la contraseña.";
  else if (
    usuarios.length &&
    !usuarios.some((u) => u.correo === f.correo.trim() && u.password === f.password)
  )
    e.password = "Correo o contraseña incorrectos.";
  return e;
}

export const esValido = (errores) => Object.keys(errores).length === 0;
