import StatusBadge from "../components/StatusBadge";
import { formatearId } from "../utils/filters";

function RequestDetailPage({ solicitud, usuario, onBack, onEvaluate }) {
  if (!solicitud) return <div className="container page-container"><div className="empty-state content-card">La solicitud no existe.</div><button className="btn btn-outline-secondary mt-3" onClick={onBack}>Volver</button></div>;
  const puedeEvaluar = usuario.rol === "Profesional Evaluador" && solicitud.responsable === usuario.nombre && solicitud.estado !== "Finalizada";

  return <div className="container page-container narrow-page">
    <div className="page-header"><div><p className="eyebrow">SOLICITUD #{formatearId(solicitud.id)}</p><h1>Detalle de solicitud</h1><p>Información consolidada del candidato y del proceso de evaluación.</p></div><button className="btn btn-outline-secondary" onClick={onBack}>Volver</button></div>
    <div className="content-card mb-4"><div className="card-body p-4 p-md-5">
      <div className="d-flex flex-wrap justify-content-between gap-3 mb-4"><div><h2 className="h4 mb-1">{solicitud.candidato}</h2><p className="text-secondary mb-0">{solicitud.cargo}</p></div><StatusBadge estado={solicitud.estado} /></div>
      <div className="detail-grid"><div><span>Fecha de solicitud</span><strong>{solicitud.fecha}</strong></div><div><span>Responsable</span><strong>{solicitud.responsable}</strong></div><div><span>Familia de cargo</span><strong>{solicitud.familia || "No registrada"}</strong></div><div><span>Fecha de evaluación</span><strong>{solicitud.fechaEvaluacion || "Pendiente"}</strong></div></div>
      <div className="detail-block"><span>Observaciones de la solicitud</span><p>{solicitud.observaciones || "Sin observaciones."}</p></div>
    </div></div>

    {solicitud.evaluacion && <div className="content-card mb-4"><div className="card-body p-4 p-md-5"><p className="eyebrow">RESULTADO REGISTRADO</p><h2 className="h5">Evaluación psicolaboral</h2><div className="detail-block"><span>Resultado general</span><p>{solicitud.resultado || "Sin resultado registrado."}</p></div><div className="detail-block mb-0"><span>Observaciones</span><p>{solicitud.evaluacion}</p></div></div></div>}

    {puedeEvaluar && <button className="btn btn-primary btn-lg" onClick={onEvaluate}>Registrar evaluación</button>}
    {usuario.rol === "Profesional Evaluador" && !puedeEvaluar && solicitud.estado !== "Finalizada" && <div className="notice-panel">Esta solicitud está asignada a <strong>{solicitud.responsable}</strong>. Solo el responsable puede registrar la evaluación.</div>}
  </div>;
}

export default RequestDetailPage;
