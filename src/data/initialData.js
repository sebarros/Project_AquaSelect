// Datos ficticios (simulados). La integración con backend/BD corresponde a la etapa Full Stack.
import { ANALISTA, EVALUADOR } from "./roles";

export const usuarios = [
  { nombre: "Ana Torres", rol: ANALISTA },
  { nombre: "Carlos Muñoz", rol: EVALUADOR },
  { nombre: "Patricia Vega", rol: EVALUADOR },
  { nombre: "Rodrigo Núñez", rol: EVALUADOR }
];

export const evaluadores = usuarios.filter((u) => u.rol === EVALUADOR).map((u) => u.nombre);

export const ESTADOS = ["Pendiente", "En proceso", "Finalizada"];

export const initialCandidates = [
  { id: 1, nombre: "Valentina Soto", correo: "valentina.soto@demo.cl", telefono: "+56 9 5555 1001", cargo: "Analista de Datos", familia: "Tecnología" },
  { id: 2, nombre: "Martín Rojas", correo: "martin.rojas@demo.cl", telefono: "+56 9 5555 1002", cargo: "Supervisor de Operaciones", familia: "Operaciones" },
  { id: 3, nombre: "Camila Fuentes", correo: "camila.fuentes@demo.cl", telefono: "+56 9 5555 1003", cargo: "Analista de Personas", familia: "Administración" },
  { id: 4, nombre: "Tomás Pérez", correo: "tomas.perez@demo.cl", telefono: "+56 9 5555 1004", cargo: "Desarrollador de Software", familia: "Tecnología" }
];

export const initialRequests = [
  { id: 1, candidatoId: 1, candidato: "Valentina Soto", cargo: "Analista de Datos", familia: "Tecnología", fecha: "2026-10-01", estado: "Pendiente", responsable: "Carlos Muñoz", observaciones: "Solicitud creada para el proceso de selección." },
  { id: 2, candidatoId: 2, candidato: "Martín Rojas", cargo: "Supervisor de Operaciones", familia: "Operaciones", fecha: "2026-09-29", estado: "En proceso", responsable: "Carlos Muñoz", observaciones: "Evaluación en curso." },
  { id: 3, candidatoId: 3, candidato: "Camila Fuentes", cargo: "Analista de Personas", familia: "Administración", fecha: "2026-09-25", estado: "Finalizada", responsable: "Carlos Muñoz", observaciones: "Proceso completado.", fechaEvaluacion: "2026-09-30", resultado: "Evaluación registrada y finalizada.", evaluacion: "Se registraron los antecedentes generales del proceso." },
  { id: 4, candidatoId: 4, candidato: "Tomás Pérez", cargo: "Desarrollador de Software", familia: "Tecnología", fecha: "2026-09-24", estado: "En proceso", responsable: "Carlos Muñoz", observaciones: "Pendiente de cierre de evaluación." }
];
