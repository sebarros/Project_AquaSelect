import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { formatearId } from "../utils/filters";
import { ANALISTA, EVALUADOR } from "../data/roles";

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

function DashboardPage({ usuario, data, solicitudes }) {
  const esAnalista = usuario.rol === ANALISTA;
  const esEvaluador = usuario.rol === EVALUADOR;
  const solicitudesVisibles = esEvaluador
    ? solicitudes.filter((s) => s.responsable === usuario.nombre)
    : solicitudes;
  const [filtroEstado, setFiltroEstado] = useState("Todas");

  const solicitudesFiltradas = useMemo(() => {
    if (filtroEstado === "Todas") return solicitudesVisibles;
    return solicitudesVisibles.filter((solicitud) => solicitud.estado === filtroEstado);
  }, [solicitudesVisibles, filtroEstado]);
  const recientes = solicitudesFiltradas.slice(0, 5);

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

  const filtros = [
    { label: "Todas", value: "Todas" },
    { label: "Pendientes", value: "Pendiente" },
    { label: "En proceso", value: "En proceso" },
    { label: "Finalizadas", value: "Finalizada" }
  ];

  const destinoSolicitudes = esEvaluador ? "/mis-solicitudes" : "/solicitudes";
  const etiquetaRol = esAnalista ? "Analista de Reclutamiento" : "Profesional Evaluador";
  const descripcionBienvenida = esAnalista
    ? "Gestiona candidatos y solicitudes de evaluación."
    : "Revisa tus solicitudes y registra las evaluaciones.";

  return (
    <div className="dashboard-content">
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-copy">
          <span className="dashboard-role-badge"><i />{etiquetaRol}</span>
          <h1>Hola, {usuario.nombre}</h1>
          <p>{descripcionBienvenida}</p>
        </div>
      </section>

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

      <section className="dashboard-recent-card">
        <div className="dashboard-recent-heading">
          <div className="dashboard-recent-title">
            <p className="dashboard-section-kicker">SEGUIMIENTO OPERATIVO</p>
            <h2>Solicitudes recientes</h2>
          </div>
          <div className="dashboard-recent-tools">
            <div className="dashboard-status-filters" role="group" aria-label="Filtrar solicitudes por estado">
              {filtros.map((filtro) => (
                <button
                  type="button"
                  key={filtro.value}
                  className={filtroEstado === filtro.value ? "active" : ""}
                  aria-pressed={filtroEstado === filtro.value}
                  onClick={() => setFiltroEstado(filtro.value)}
                >
                  {filtro.label}
                </button>
              ))}
            </div>
            <Link className="dashboard-view-all" to={destinoSolicitudes}>
              Ver todas <span aria-hidden="true">›</span>
            </Link>
          </div>
        </div>

        <div className="dashboard-table-wrap">
          <table className="dashboard-requests-table">
            <thead>
              <tr>
                <th>Candidato</th>
                <th>Cargo postulado</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {recientes.map((solicitud) => (
                <tr key={solicitud.id}>
                  <td data-label="Candidato">
                    <div className="dashboard-person-cell">
                      <span>
                        <strong>{solicitud.candidato}</strong>
                        <small>Solicitud #{formatearId(solicitud.id)}</small>
                      </span>
                    </div>
                  </td>
                  <td data-label="Cargo postulado"><strong className="dashboard-job-name">{solicitud.cargo}</strong></td>
                  <td data-label="Responsable">
                    <div className="dashboard-owner-cell">
                      <span>{solicitud.responsable}</span>
                    </div>
                  </td>
                  <td data-label="Estado"><StatusBadge estado={solicitud.estado} /></td>
                  <td data-label="Fecha"><time dateTime={solicitud.fecha}>{solicitud.fecha}</time></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!recientes.length && (
            <div className="dashboard-empty-state">
              {filtroEstado === "Todas" ? "Aún no hay solicitudes para mostrar." : "No hay solicitudes con este estado."}
            </div>
          )}
        </div>

        <div className="dashboard-recent-footer">
          <span>Mostrando {recientes.length} de {solicitudesFiltradas.length} solicitudes registradas</span>
          <div className="dashboard-status-legend" aria-label="Leyenda de estados">
            <span><i className="pending" />Pendiente</span>
            <span><i className="progress" />En proceso</span>
            <span><i className="done" />Finalizada</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
