import { ANALISTA, EVALUADOR } from "./roles";

export const usuarios = [
  { nombre: "Ana Torres", correo: "ana.torres@gmail.cl", password: "1234", rol: ANALISTA },
  { nombre: "Carlos Muñoz", correo: "carlos.munoz@gmail.cl", password: "1234", rol: EVALUADOR },
  { nombre: "Patricia Vega", correo: "patricia.vega@gmail.cl", password: "1234", rol: EVALUADOR },
  { nombre: "Rodrigo Núñez", correo: "rodrigo.nunez@gmail.cl", password: "1234", rol: EVALUADOR }
];

export const evaluadores = usuarios.filter((u) => u.rol === EVALUADOR).map((u) => u.nombre);
export const ESTADOS = ["Pendiente", "En proceso", "Finalizada"];

export const initialCandidates = [
  {
    id: 1,
    nombre: "Valentina Soto",
    correo: "valentina.soto@demo.cl",
    telefono: "+56 9 5555 1001",
    cargo: "Analista de Datos",
    familia: "Tecnología"
  },
  {
    id: 2,
    nombre: "Martín Rojas",
    correo: "martin.rojas@demo.cl",
    telefono: "+56 9 5555 1002",
    cargo: "Supervisor de Operaciones",
    familia: "Operaciones"
  },
  {
    id: 3,
    nombre: "Camila Fuentes",
    correo: "camila.fuentes@demo.cl",
    telefono: "+56 9 5555 1003",
    cargo: "Analista de Personas",
    familia: "Administración"
  },
  {
    id: 4,
    nombre: "Tomás Pérez",
    correo: "tomas.perez@demo.cl",
    telefono: "+56 9 5555 1004",
    cargo: "Desarrollador de Software",
    familia: "Tecnología"
  },
  {
    id: 5,
    nombre: "Daniela Silva",
    correo: "daniela.silva@demo.cl",
    telefono: "+56 9 5555 1005",
    cargo: "Analista Financiero",
    familia: "Finanzas"
  },
  {
    id: 6,
    nombre: "Felipe Contreras",
    correo: "felipe.contreras@demo.cl",
    telefono: "+56 9 5555 1006",
    cargo: "Coordinador de Logística",
    familia: "Operaciones"
  },
  {
    id: 7,
    nombre: "Javiera Morales",
    correo: "javiera.morales@demo.cl",
    telefono: "+56 9 5555 1007",
    cargo: "Analista de Personas",
    familia: "Recursos Humanos"
  },
  {
    id: 8,
    nombre: "Nicolás Vargas",
    correo: "nicolas.vargas@demo.cl",
    telefono: "+56 9 5555 1008",
    cargo: "Ingeniero de Soporte TI",
    familia: "Tecnología"
  },
  {
    id: 9,
    nombre: "Sofía Herrera",
    correo: "sofia.herrera@demo.cl",
    telefono: "+56 9 5555 1009",
    cargo: "Ejecutivo Comercial",
    familia: "Comercial"
  },
  {
    id: 10,
    nombre: "Diego Navarro",
    correo: "diego.navarro@demo.cl",
    telefono: "+56 9 5555 1010",
    cargo: "Asistente Administrativo",
    familia: "Administración"
  },
  {
    id: 11,
    nombre: "Antonia Reyes",
    correo: "antonia.reyes@demo.cl",
    telefono: "+56 9 5555 1011",
    cargo: "Desarrollador de Software",
    familia: "Tecnología"
  },
  {
    id: 12,
    nombre: "Sebastián Castro",
    correo: "sebastian.castro@demo.cl",
    telefono: "+56 9 5555 1012",
    cargo: "Supervisor de Operaciones",
    familia: "Operaciones"
  }
];

export const initialRequests = [
  {
    id: 1,
    candidatoId: 1,
    candidato: "Valentina Soto",
    cargo: "Analista de Datos",
    familia: "Tecnología",
    fecha: "2026-10-01",
    estado: "Pendiente",
    responsable: "Carlos Muñoz",
    observaciones: "Solicitud creada para el proceso de selección."
  },
  {
    id: 2,
    candidatoId: 2,
    candidato: "Martín Rojas",
    cargo: "Supervisor de Operaciones",
    familia: "Operaciones",
    fecha: "2026-09-29",
    estado: "En proceso",
    responsable: "Carlos Muñoz",
    observaciones: "Evaluación en curso."
  },
  {
    id: 3,
    candidatoId: 3,
    candidato: "Camila Fuentes",
    cargo: "Analista de Personas",
    familia: "Administración",
    fecha: "2026-09-25",
    estado: "Finalizada",
    responsable: "Carlos Muñoz",
    observaciones: "Proceso completado.",
    fechaEvaluacion: "2026-09-30",
    resultado: "Evaluación registrada y finalizada.",
    evaluacion: "Se registraron los antecedentes generales del proceso."
  },
  {
    id: 4,
    candidatoId: 4,
    candidato: "Tomás Pérez",
    cargo: "Desarrollador de Software",
    familia: "Tecnología",
    fecha: "2026-09-24",
    estado: "En proceso",
    responsable: "Carlos Muñoz",
    observaciones: "Pendiente de cierre de evaluación."
  },
  {
    id: 5,
    candidatoId: 5,
    candidato: "Daniela Silva",
    cargo: "Analista Financiero",
    familia: "Finanzas",
    fecha: "2026-10-03",
    estado: "Pendiente",
    responsable: "Patricia Vega",
    observaciones: "Solicitud asignada para evaluación inicial."
  },
  {
    id: 6,
    candidatoId: 6,
    candidato: "Felipe Contreras",
    cargo: "Coordinador de Logística",
    familia: "Operaciones",
    fecha: "2026-10-04",
    estado: "En proceso",
    responsable: "Patricia Vega",
    observaciones: "Entrevista psicolaboral en coordinación."
  },
  {
    id: 7,
    candidatoId: 7,
    candidato: "Javiera Morales",
    cargo: "Analista de Personas",
    familia: "Recursos Humanos",
    fecha: "2026-10-05",
    estado: "Pendiente",
    responsable: "Patricia Vega",
    observaciones: "Pendiente de evaluación."
  },
  {
    id: 8,
    candidatoId: 8,
    candidato: "Nicolás Vargas",
    cargo: "Ingeniero de Soporte TI",
    familia: "Tecnología",
    fecha: "2026-10-06",
    estado: "Finalizada",
    responsable: "Patricia Vega",
    observaciones: "Evaluación completada.",
    fechaEvaluacion: "2026-10-10",
    resultado: "Resultado favorable para continuar el proceso.",
    evaluacion: "Competencias técnicas y de colaboración evaluadas."
  },
  {
    id: 9,
    candidatoId: 9,
    candidato: "Sofía Herrera",
    cargo: "Ejecutivo Comercial",
    familia: "Comercial",
    fecha: "2026-10-07",
    estado: "Pendiente",
    responsable: "Rodrigo Núñez",
    observaciones: "Solicitud recibida y asignada."
  },
  {
    id: 10,
    candidatoId: 10,
    candidato: "Diego Navarro",
    cargo: "Asistente Administrativo",
    familia: "Administración",
    fecha: "2026-10-08",
    estado: "En proceso",
    responsable: "Rodrigo Núñez",
    observaciones: "Evaluación en desarrollo."
  },
  {
    id: 11,
    candidatoId: 11,
    candidato: "Antonia Reyes",
    cargo: "Desarrollador de Software",
    familia: "Tecnología",
    fecha: "2026-10-09",
    estado: "Pendiente",
    responsable: "Rodrigo Núñez",
    observaciones: "Pendiente de entrevista."
  },
  {
    id: 12,
    candidatoId: 12,
    candidato: "Sebastián Castro",
    cargo: "Supervisor de Operaciones",
    familia: "Operaciones",
    fecha: "2026-10-10",
    estado: "Finalizada",
    responsable: "Rodrigo Núñez",
    observaciones: "Proceso finalizado.",
    fechaEvaluacion: "2026-10-14",
    resultado: "Resultado favorable.",
    evaluacion: "Perfil alineado con las competencias del cargo."
  }
];
