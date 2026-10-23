import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { filtrarCandidatos } from "../utils/filters";

function CandidatesPage({ candidatos, solicitudes }) {
  const [busqueda, setBusqueda] = useState("");
  const [familia, setFamilia] = useState("Todas");
  const familias = ["Todas", ...new Set(candidatos.map((c) => c.familia))];
  const filtrados = useMemo(() => filtrarCandidatos(candidatos, { busqueda, familia }), [busqueda, familia, candidatos]);

  return (
    <div className="container page-container">
      <div className="page-header"><div><p className="eyebrow">RECLUTAMIENTO</p><h1>Candidatos</h1><p>Personas registradas que participan en un proceso de selección.</p></div><Link className="btn btn-primary" to="/candidatos/nuevo">+ Registrar candidato</Link></div>
      <div className="content-card">
        <div className="filter-row p-3 border-bottom">
          <input className="form-control" aria-label="Buscar candidato" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre o cargo" />
          <select className="form-select" aria-label="Filtrar por familia" value={familia} onChange={(e) => setFamilia(e.target.value)}>{familias.map((item) => <option key={item}>{item}</option>)}</select>
          <button className="btn btn-outline-secondary" onClick={() => { setBusqueda(""); setFamilia("Todas"); }}>Limpiar</button>
        </div>
        <div className="table-responsive"><table className="table table-hover align-middle mb-0">
          <thead><tr><th>Candidato</th><th>Cargo</th><th>Familia</th><th>Solicitudes</th><th>Acciones</th></tr></thead>
          <tbody>{filtrados.map((candidato) => {
            const cantidad = solicitudes.filter((s) => s.candidatoId === candidato.id).length;
            return <tr key={candidato.id}><td><strong>{candidato.nombre}</strong><small className="d-block text-secondary">{candidato.correo}</small></td><td>{candidato.cargo}</td><td>{candidato.familia}</td><td><span className="count-pill">{cantidad}</span></td><td><div className="action-buttons justify-content-end"><Link className="btn btn-sm btn-primary" to={`/solicitudes/nueva?candidato=${candidato.id}`}>Nueva solicitud</Link><Link className="btn btn-sm btn-outline-secondary" to={`/candidatos/${candidato.id}/editar`}>Editar</Link></div></td></tr>;
          })}</tbody>
        </table></div>
        {!filtrados.length && <div className="empty-state">No se encontraron candidatos.</div>}
      </div>
    </div>
  );
}

export default CandidatesPage;
