import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { formatearId } from "../utils/filters";
import { ANALISTA, EVALUADOR } from "../data/roles";

function DashboardPage({ usuario, data, solicitudes }) {
  const esAnalista = usuario.rol === ANALISTA;
  const esEvaluador = usuario.rol === EVALUADOR;
  const solicitudesVisibles = esEvaluador
    ? solicitudes.filter((s) => s.responsable === usuario.nombre)
    : solicitudes;
  const recientes = solicitudesVisibles.slice(0, 5);

  return (
    <div className="container page-container">
      <section className="hero-panel mb-4">
        <div>
          <p className="eyebrow">PANEL PRINCIPAL</p>
          <h1>Hola, {usuario.nombre}</h1>
          <p>
            {esAnalista
              ? "Gestiona candidatos y solicitudes de evaluación."
              : "Revisa tus solicitudes y registra las evaluaciones."}
          </p>
        </div>
        <div className="hero-role">{usuario.rol}</div>
      </section>

      <section className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <div className="stat-card">
            <span className="stat-label">Candidatos</span>
            <strong>{data.candidatos}</strong>
            <small>Registrados</small>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="stat-card">
            <span className="stat-label">Pendientes</span>
            <strong>{data.pendientes}</strong>
            <small>Por gestionar</small>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="stat-card">
            <span className="stat-label">En proceso</span>
            <strong>{data.proceso}</strong>
            <small>En evaluación</small>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="stat-card">
            <span className="stat-label">Finalizadas</span>
            <strong>{data.finalizadas}</strong>
            <small>Evaluaciones</small>
          </div>
        </div>
      </section>

      <section className="content-card">
        <div className="card-heading">
          <div>
            <p className="eyebrow mb-1">SEGUIMIENTO</p>
            <h2>Solicitudes recientes</h2>
          </div>
          <Link
            className="btn btn-sm btn-outline-primary"
            to={esEvaluador ? "/mis-solicitudes" : "/solicitudes"}
          >
            {esEvaluador ? "Ver mis solicitudes" : "Ver todas"}
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Candidato</th>
                <th>Cargo</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {recientes.map((solicitud) => (
                <tr key={solicitud.id}>
                  <td>
                    <strong>{solicitud.candidato}</strong>
                    {solicitud.origen && <span className="origin-badge" title="Postulación recibida desde el portal público">Portal</span>}
                    <small className="d-block text-secondary">
                      Solicitud #{formatearId(solicitud.id)}
                    </small>
                  </td>
                  <td>{solicitud.cargo}</td>
                  <td>{solicitud.responsable}</td>
                  <td>
                    <StatusBadge estado={solicitud.estado} />
                  </td>
                  <td>{solicitud.fecha}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!recientes.length && (
          <div className="empty-state">Aún no hay solicitudes para mostrar.</div>
        )}
      </section>
    </div>
  );
}

export default DashboardPage;
