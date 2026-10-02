import { useMemo, useState } from "react";
import StatusBadge from "../components/StatusBadge";

function RequestsPage({ solicitudes, usuario, soloAsignadas = false, onCreate, onOpen }) {
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("Todos");
  const [fecha, setFecha] = useState("");
  const [responsable, setResponsable] = useState("Todos");
  const soloLectura = usuario.rol === "Jefatura / Contraparte" || usuario.rol === "Administrador académico";

  const responsables = ["Todos", ...new Set(solicitudes.map((s) => s.responsable))];
  const lista = useMemo(() => solicitudes.filter((s) => {
    const texto = busqueda.toLowerCase();
    const coincideAsignacion = !soloAsignadas || s.responsable === usuario.nombre;
    const coincideTexto = s.candidato.toLowerCase().includes(texto) || s.cargo.toLowerCase().includes(texto);
    const coincideEstado = estado === "Todos" || s.estado === estado;
    const coincideFecha = !fecha || s.fecha === fecha;
    const coincideResponsable = responsable === "Todos" || s.responsable === responsable;
    return coincideAsignacion && coincideTexto && coincideEstado && coincideFecha && coincideResponsable;
  }), [solicitudes, busqueda, estado, fecha, responsable, soloAsignadas, usuario.nombre]);

  function limpiar() { setBusqueda(""); setEstado("Todos"); setFecha(""); setResponsable("Todos"); }

  return <div className="container page-container">
    <div className="page-header"><div><p className="eyebrow">SEGUIMIENTO</p><h1>{soloAsignadas ? "Mis solicitudes" : "Solicitudes"}</h1><p>{soloAsignadas ? "Solicitudes de evaluación asignadas a tu perfil." : "Seguimiento de las evaluaciones psicolaborales creadas en el sistema."}</p></div>{usuario.rol === "Analista de Reclutamiento" && !soloAsignadas && <button className="btn btn-primary" onClick={onCreate}>+ Crear solicitud</button>}</div>

    <div className="content-card">
      <div className="filter-grid p-3 border-bottom"><input className="form-control" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar candidato o cargo" /><select className="form-select" value={estado} onChange={(e) => setEstado(e.target.value)}><option>Todos</option><option>Pendiente</option><option>En proceso</option><option>Finalizada</option></select><input className="form-control" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /><select className="form-select" value={responsable} onChange={(e) => setResponsable(e.target.value)}>{responsables.map((item) => <option key={item}>{item}</option>)}</select><button className="btn btn-outline-secondary" onClick={limpiar}>Limpiar</button></div>
      <div className="table-responsive"><table className="table table-hover align-middle mb-0"><thead><tr><th>Candidato</th><th>Cargo</th><th>Fecha</th><th>Estado</th><th>Responsable</th><th></th></tr></thead><tbody>{lista.map((s) => <tr key={s.id}><td><strong>{s.candidato}</strong><small className="d-block text-secondary">Solicitud #{String(s.id).padStart(3, "0")}</small></td><td>{s.cargo}</td><td>{s.fecha}</td><td><StatusBadge estado={s.estado} /></td><td>{s.responsable}</td><td className="text-end"><button className="btn btn-sm btn-outline-primary" onClick={() => onOpen(s)}>{soloLectura ? "Consultar" : "Ver detalle"}</button></td></tr>)}</tbody></table></div>
      {!lista.length && <div className="empty-state">No se encontraron solicitudes con esos filtros.</div>}
    </div>
  </div>;
}

export default RequestsPage;
