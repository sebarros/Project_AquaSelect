import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { filtrarSolicitudes, formatearId } from "../utils/filters";

function RequestsPage({ solicitudes, usuario, soloAsignadas = false }) {
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("Todos");
  const [fecha, setFecha] = useState("");
  const [responsable, setResponsable] = useState("Todos");
  const soloLectura = usuario.rol === "Jefatura / Contraparte" || usuario.rol === "Administrador académico";

  const responsables = ["Todos", ...new Set(solicitudes.map((s) => s.responsable))];
  const lista = useMemo(
    () => filtrarSolicitudes(solicitudes, { busqueda, estado, fecha, responsable, soloDe: soloAsignadas ? usuario.nombre : null }),
    [solicitudes, busqueda, estado, fecha, responsable, soloAsignadas, usuario.nombre]
  );

  function limpiar() { setBusqueda(""); setEstado("Todos"); setFecha(""); setResponsable("Todos"); }

  return <div className="container page-container">
    <div className="page-header"><div><p className="eyebrow">SEGUIMIENTO</p><h1>{soloAsignadas ? "Mis solicitudes" : "Solicitudes"}</h1><p>{soloAsignadas ? "Solicitudes de evaluación asignadas a tu perfil." : "Seguimiento de las evaluaciones psicolaborales creadas en el sistema."}</p></div>{usuario.rol === "Analista de Reclutamiento" && !soloAsignadas && <Link className="btn btn-primary" to="/solicitudes/nueva">+ Crear solicitud</Link>}</div>

    <div className="content-card">
      <div className="filter-grid p-3 border-bottom"><input className="form-control" aria-label="Buscar solicitud" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar candidato o cargo" /><select className="form-select" aria-label="Filtrar por estado" value={estado} onChange={(e) => setEstado(e.target.value)}><option>Todos</option><option>Pendiente</option><option>En proceso</option><option>Finalizada</option></select><input className="form-control" aria-label="Filtrar por fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /><select className="form-select" aria-label="Filtrar por responsable" value={responsable} onChange={(e) => setResponsable(e.target.value)}>{responsables.map((item) => <option key={item}>{item}</option>)}</select><button className="btn btn-outline-secondary" onClick={limpiar}>Limpiar</button></div>
      <div className="table-responsive"><table className="table table-hover align-middle mb-0"><thead><tr><th>Candidato</th><th>Cargo</th><th>Fecha</th><th>Estado</th><th>Responsable</th><th></th></tr></thead><tbody>{lista.map((s) => <tr key={s.id}><td><strong>{s.candidato}</strong><small className="d-block text-secondary">Solicitud #{formatearId(s.id)}</small></td><td>{s.cargo}</td><td>{s.fecha}</td><td><StatusBadge estado={s.estado} /></td><td>{s.responsable}</td><td className="text-end"><Link className="btn btn-sm btn-outline-primary" to={`/solicitudes/${s.id}`}>{soloLectura ? "Consultar" : "Ver detalle"}</Link></td></tr>)}</tbody></table></div>
      {!lista.length && <div className="empty-state">No se encontraron solicitudes con esos filtros.</div>}
    </div>
  </div>;
}

export default RequestsPage;
