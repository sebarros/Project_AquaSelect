function IconoIndicador({ tipo }) {
  const formas = {
    candidatos: <><circle cx="9" cy="8" r="3"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.2"/><path d="M16 14.5a4.5 4.5 0 0 1 4.5 4.5"/></>,
    pendientes: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    proceso: <><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4.5h6M9 12l2 2 4-4"/></>,
    finalizadas: <><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></>
  };
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {formas[tipo]}
    </svg>
  );
}

export default function DashboardStats({ data }) {
  const indicadores = [
    {
      id: "candidatos",
      titulo: "Candidatos",
      valor: data.candidatos,
      etiqueta: "Candidatos registrados",
      nota: "Registrados en base activa",
      icono: "candidatos",
      tono: "blue"
    },
    {
      id: "pendientes",
      titulo: "Pendientes",
      valor: data.pendientes,
      etiqueta: "Requiere gestión",
      nota: "Por asignar o iniciar test",
      icono: "pendientes",
      tono: "amber"
    },
    {
      id: "proceso",
      titulo: "En proceso",
      valor: data.proceso,
      etiqueta: "En evaluación",
      nota: "Batería psicométrica activa",
      icono: "proceso",
      tono: "indigo"
    },
    {
      id: "finalizadas",
      titulo: "Finalizadas",
      valor: data.finalizadas,
      etiqueta: "Informes listos",
      nota: "Evaluaciones concluidas",
      icono: "finalizadas",
      tono: "green"
    }
  ];

  return (
      <section className="dashboard-stats" aria-label="Indicadores principales">
        {indicadores.map((indicador) => (
          <article className={`dashboard-stat-card tone-${indicador.tono}`} key={indicador.id}>
            <div className="dashboard-stat-top">
              <span className="dashboard-stat-label">{indicador.titulo}</span>
              <span className="dashboard-stat-icon"><IconoIndicador tipo={indicador.icono} /></span>
            </div>
            <div className="dashboard-stat-value-row">
              <strong>{indicador.valor}</strong>
              <span className="dashboard-stat-tag">{indicador.etiqueta}</span>
            </div>
            <div className="dashboard-stat-foot">
              <span>{indicador.nota}</span>
            </div>
          </article>
        ))}
      </section>
  );
}
