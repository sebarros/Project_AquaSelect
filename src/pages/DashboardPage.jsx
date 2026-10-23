import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { formatearId } from "../utils/filters";

function DashboardPage({ usuario, data, solicitudes }) {
  const solicitudesVisibles = usuario.rol === "Profesional Evaluador"
    ? solicitudes.filter((s) => s.responsable === usuario.nombre)
    : solicitudes;

  const recientes = solicitudesVisibles.slice(0, 4);
  const esAnalista = usuario.rol === "Analista de Reclutamiento";
  const esEvaluador = usuario.rol === "Profesional Evaluador";
  const esAdmin = usuario.rol === "Administrador académico";
  const esJefatura = usuario.rol === "Jefatura / Contraparte";

  return (
    <div className="container page-container">
      <section className="hero-panel mb-4">
        <div>
          <p className="eyebrow">PANEL PRINCIPAL</p>
          <h1>Hola, {usuario.nombre}</h1>
          <p>{esAnalista ? "Gestiona candidatos y solicitudes de evaluación." : esEvaluador ? "Revisa tus solicitudes y registra las evaluaciones." : esAdmin ? "Administra la configuración y los datos ficticios del MVP." : "Consulta el avance general del proceso de evaluación."}</p>
        </div>
        <div className="hero-role">{usuario.rol}</div>
      </section>

      <section className="row g-3 mb-4">
        <div className="col-6 col-xl-3"><div className="stat-card"><span className="stat-label">Candidatos</span><strong>{data.candidatos}</strong><small>Registrados</small></div></div>
        <div className="col-6 col-xl-3"><div className="stat-card"><span className="stat-label">Pendientes</span><strong>{data.pendientes}</strong><small>Por gestionar</small></div></div>
        <div className="col-6 col-xl-3"><div className="stat-card"><span className="stat-label">En proceso</span><strong>{data.proceso}</strong><small>En evaluación</small></div></div>
        <div className="col-6 col-xl-3"><div className="stat-card"><span className="stat-label">Finalizadas</span><strong>{data.finalizadas}</strong><small>Evaluaciones</small></div></div>
      </section>

      <section className="row g-4">
        <div className="col-lg-8">
          <div className="content-card h-100">
            <div className="card-heading">
              <div><p className="eyebrow mb-1">SEGUIMIENTO</p><h2>Solicitudes recientes</h2></div>
              <Link className="btn btn-sm btn-outline-primary" to={esEvaluador ? "/mis-solicitudes" : "/solicitudes"}>{esEvaluador ? "Ver mis solicitudes" : "Ver todas"}</Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead><tr><th>Candidato</th><th>Cargo</th><th>Estado</th><th>Fecha</th><th></th></tr></thead>
                <tbody>
                  {recientes.map((solicitud) => (
                    <tr key={solicitud.id}>
                      <td><strong>{solicitud.candidato}</strong><small className="d-block text-secondary">Solicitud #{formatearId(solicitud.id)}</small></td>
                      <td>{solicitud.cargo}</td><td><StatusBadge estado={solicitud.estado} /></td><td>{solicitud.fecha}</td>
                      <td className="text-end"><Link className="btn btn-sm btn-light border" to={`/solicitudes/${solicitud.id}`}>Ver</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="content-card h-100">
            <div className="card-heading"><div><p className="eyebrow mb-1">FLUJO</p><h2>Cómo funciona</h2></div></div>
            <div className="mini-flow">
              <div><span>01</span><section><strong>Candidato</strong><small>Se registra la información básica.</small></section></div>
              <div><span>02</span><section><strong>Solicitud</strong><small>Se crea y asigna la evaluación.</small></section></div>
              <div><span>03</span><section><strong>Evaluación</strong><small>Se registra fecha, observaciones y resultado.</small></section></div>
              <div><span>04</span><section><strong>Estado</strong><small>Se actualiza hasta finalizar el proceso.</small></section></div>
            </div>
          </div>
        </div>
      </section>

      {esAdmin && (
        <section className="notice-panel mt-4"><strong>Modo administrador:</strong> usa Administración para revisar usuarios, roles, catálogos y datos ficticios.</section>
      )}
      {esJefatura && (
        <section className="notice-panel mt-4"><strong>Vista de consulta:</strong> este perfil puede revisar indicadores y avance sin modificar información del proceso.</section>
      )}
    </div>
  );
}

export default DashboardPage;
