const FECHA = "2026-11-02";

// Definición compacta: cada vacante comparte la misma estructura que usa el portal y el panel interno.
const base = (id, titulo, area, ubicacion, modalidad, descripcion, responsabilidades, requisitos, beneficios, extra = {}) => ({
  id,
  titulo,
  area,
  ubicacion,
  modalidad,
  jornada: "Jornada completa",
  tipoContrato: "Indefinido",
  salario: "A convenir",
  descripcion,
  responsabilidades: responsabilidades.join("\n"),
  requisitos: requisitos.join("\n"),
  beneficios: beneficios.join("\n"),
  estado: "Publicada",
  fechaPublicacion: FECHA,
  ...extra
});

export const initialVacancies = [
  base(
    1, "Analista de Datos", "Tecnología", "Santiago, Chile", "Híbrida",
    "Buscamos una persona analítica que transforme datos en información útil para apoyar decisiones del negocio.",
    ["Analizar bases de datos y generar reportes", "Construir indicadores y paneles de seguimiento", "Colaborar con distintas áreas para detectar oportunidades de mejora"],
    ["Manejo de Excel y SQL", "Conocimientos de visualización de datos", "Capacidad analítica y comunicación efectiva"],
    ["Capacitación continua", "Seguro complementario", "Modalidad de trabajo flexible"],
    { tipoContrato: "Plazo fijo, con posibilidad de indefinido", fechaPublicacion: "2026-11-01" }
  ),
  base(
    2, "Supervisor de Operaciones", "Operaciones", "Concepción, Chile", "Presencial",
    "Liderar la operación diaria, coordinando equipos y asegurando el cumplimiento de los estándares de servicio y seguridad.",
    ["Coordinar y acompañar al equipo operativo", "Monitorear indicadores de desempeño", "Proponer mejoras a los procesos"],
    ["Experiencia liderando equipos", "Planificación y resolución de problemas", "Disponibilidad para trabajar presencialmente"],
    ["Desarrollo profesional", "Estabilidad laboral", "Beneficios corporativos"]
  ),
  base(
    3, "Desarrollador de Software", "Tecnología", "Remoto, Chile", "Remota",
    "Buscamos un desarrollador que participe en el diseño, construcción y mejora de soluciones digitales.",
    ["Desarrollar y mantener aplicaciones", "Participar en revisiones de código", "Colaborar con equipos de producto y diseño"],
    ["Experiencia con JavaScript y React", "Conocimiento de APIs y control de versiones", "Autonomía y trabajo en equipo"],
    ["Trabajo remoto", "Presupuesto de formación", "Días administrativos"],
    { fechaPublicacion: "2026-11-03" }
  ),
  base(
    4, "Ingeniero de Soporte TI", "Tecnología", "Puerto Montt, Chile", "Híbrida",
    "Brindar soporte técnico a usuarios internos y asegurar la continuidad de los equipos, redes y sistemas de la organización.",
    ["Atender y resolver incidentes de hardware, software y redes", "Administrar accesos, cuentas y licencias", "Documentar soluciones y mantener el inventario de equipos"],
    ["Formación en Informática o carrera afín", "Conocimientos de Windows, Microsoft 365 y redes", "Vocación de servicio y buena comunicación"],
    ["Capacitación y certificaciones", "Seguro complementario", "Bono de colación"]
  ),
  base(
    5, "Coordinador de Logística", "Operaciones", "Puerto Montt, Chile", "Presencial",
    "Planificar y coordinar el abastecimiento, el transporte y la distribución para asegurar entregas oportunas y eficientes.",
    ["Coordinar rutas, transportistas y despachos", "Controlar inventarios y niveles de servicio", "Gestionar incidencias y proponer mejoras en la cadena logística"],
    ["Experiencia en logística o abastecimiento", "Manejo de Excel y sistemas de gestión (ERP)", "Orientación a resultados y trabajo bajo presión"],
    ["Estabilidad laboral", "Seguro complementario", "Movilización o transporte de acercamiento"]
  ),
  base(
    6, "Analista de Personas", "Recursos Humanos", "Santiago, Chile", "Híbrida",
    "Apoyar los procesos de gestión de personas: reclutamiento, onboarding, clima laboral y desarrollo de talento.",
    ["Apoyar procesos de reclutamiento y selección", "Coordinar la inducción de nuevos colaboradores", "Gestionar encuestas de clima y planes de acción"],
    ["Formación en Psicología, Administración o afín", "Conocimientos de procesos de selección", "Empatía, discreción y habilidades comunicacionales"],
    ["Modalidad híbrida", "Capacitación continua", "Días administrativos"]
  ),
  base(
    7, "Asistente Administrativo", "Administración", "Puerto Montt, Chile", "Presencial",
    "Brindar apoyo administrativo al equipo, ordenando documentación, coordinando agendas y atendiendo requerimientos internos.",
    ["Gestionar documentación, archivos y correspondencia", "Coordinar agendas, reuniones y viajes", "Apoyar el control de compras y proveedores"],
    ["Estudios técnicos o profesionales en Administración", "Manejo de Office a nivel usuario", "Organización, proactividad y buena atención"],
    ["Contrato indefinido", "Seguro complementario", "Bono de colación"]
  ),
  base(
    8, "Analista Contable", "Finanzas", "Santiago, Chile", "Híbrida",
    "Gestionar la contabilidad de la empresa, asegurando el correcto registro, conciliación y cumplimiento de la normativa vigente.",
    ["Registrar y conciliar movimientos contables", "Preparar cierres mensuales y declaraciones de impuestos", "Apoyar auditorías y el control interno"],
    ["Contador Auditor o carrera afín", "Experiencia con ERP contables y normativa tributaria chilena", "Rigurosidad y manejo avanzado de Excel"],
    ["Seguro complementario", "Modalidad híbrida", "Capacitación en normativa vigente"]
  ),
  base(
    9, "Analista Financiero", "Finanzas", "Santiago, Chile", "Híbrida",
    "Analizar información financiera para apoyar el control presupuestario, las proyecciones y la toma de decisiones estratégicas.",
    ["Elaborar presupuestos, proyecciones y análisis de variaciones", "Construir modelos financieros y reportes para gerencia", "Evaluar costos y rentabilidad de iniciativas"],
    ["Ingeniería Comercial, Civil Industrial o afín", "Excel avanzado y conocimiento de modelación financiera", "Capacidad analítica y comunicación ejecutiva"],
    ["Bono por desempeño", "Seguro complementario", "Desarrollo de carrera"]
  ),
  base(
    10, "Ejecutivo Comercial", "Comercial", "Puerto Montt, Chile", "Presencial",
    "Desarrollar y fidelizar una cartera de clientes, identificando oportunidades de negocio y cumpliendo metas de venta.",
    ["Prospectar clientes y gestionar una cartera activa", "Preparar propuestas comerciales y negociar condiciones", "Realizar seguimiento postventa y reportar resultados"],
    ["Experiencia en ventas B2B o atención a clientes", "Habilidades de negociación y orientación a metas", "Licencia de conducir clase B"],
    ["Renta variable con comisiones", "Vehículo o asignación de movilización", "Seguro complementario"],
    { salario: "Sueldo base + comisiones" }
  )
];
