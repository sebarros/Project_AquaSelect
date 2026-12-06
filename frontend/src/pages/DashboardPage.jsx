import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import RequestCvLink from "../components/RequestCvLink";
import StatusBadge from "../components/StatusBadge";
import { formatearId } from "../utils/filters";
import { ANALISTA, EVALUADOR } from "../data/roles";

import DashboardStats from "../components/DashboardStats";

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
  const recientes = [...solicitudesFiltradas].sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 5);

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

      <DashboardStats data={data} />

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
          <table className="dashboard-requests-table dashboard-cv-table">
            <thead>
              <tr>
                <th>Candidato</th>
                <th>Correo</th>
                <th>Cargo postulado</th>
                <th>Familia</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>CV</th>
              </tr>
            </thead>
            <tbody>
              {recientes.map((solicitud) => (
                <tr key={solicitud.id}>
                  <td data-label="Candidato">
                    <div className="dashboard-person-cell">
                      <span>
                        <strong>{solicitud.candidato}</strong>
                        <small>{solicitud.candidatoId != null ? `Candidato #${formatearId(solicitud.candidatoId)}` : "—"}</small>
                      </span>
                    </div>
                  </td>
                  <td data-label="Correo"><span className="table-email">{solicitud.correo || "—"}</span></td>
                  <td data-label="Cargo postulado"><span className="dashboard-job-name">{solicitud.cargo}</span></td>
                  <td data-label="Familia">{solicitud.familia || "—"}</td>
                  <td data-label="Responsable">
                    <div className="dashboard-owner-cell">
                      <span>{solicitud.responsable}</span>
                    </div>
                  </td>
                  <td data-label="Estado"><StatusBadge estado={solicitud.estado} /></td>
                  <td data-label="Fecha"><time dateTime={solicitud.fecha}>{solicitud.fecha}</time></td>
                  <td data-label="CV"><RequestCvLink cvId={solicitud.cvId} /></td>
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
