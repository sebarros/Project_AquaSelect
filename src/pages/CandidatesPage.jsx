import { useMemo, useState } from "react";

function CandidatesPage({ candidatos, solicitudes, onCreate, onRequest, onEdit }) {
  const [busqueda, setBusqueda] = useState("");
  const [familia, setFamilia] = useState("Todas");
  const familias = ["Todas", ...new Set(candidatos.map((c) => c.familia))];
  const filtrados = useMemo(() => {
    const texto = busqueda.toLowerCase();
    return candidatos.filter((candidato) => {
      const coincideTexto = candidato.nombre.toLowerCase().includes(texto) || candidato.cargo.toLowerCase().includes(texto);
      return coincideTexto && (familia === "Todas" || candidato.familia === familia);
    });
  }, [busqueda, familia, candidatos]);

  return (
    <div className="container page-container">
      <div className="page-header"><div><p className="eyebrow">RECLUTAMIENTO</p><h1>Candidatos</h1><p>Personas registradas que participan en un proceso de selección.</p></div><button className="btn btn-primary" onClick={onCreate}>+ Registrar candidato</button></div>

      <div className="info-panel mb-4"><strong>¿Qué ocurre aquí?</strong><span>El candidato se registra primero. Luego puedes crear una solicitud de evaluación psicolaboral asociada a su cargo.</span></div>

      <div className="content-card">
        <div className="filter-row p-3 border-bottom">
          <input className="form-control" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre o cargo" />
          <select className="form-select" value={familia} onChange={(e) => setFamilia(e.target.value)}>{familias.map((item) => <option key={item}>{item}</option>)}</select>
          <button className="btn btn-outline-secondary" onClick={() => { setBusqueda(""); setFamilia("Todas"); }}>Limpiar</button>
        </div>
        <div className="table-responsive"><table className="table table-hover align-middle mb-0">
          <thead><tr><th>Candidato</th><th>Cargo</th><th>Familia</th><th>Solicitudes</th><th>Acciones</th></tr></thead>
          <tbody>{filtrados.map((candidato) => {
            const cantidad = solicitudes.filter((s) => s.candidatoId === candidato.id).length;
            return <tr key={candidato.id}><td><strong>{candidato.nombre}</strong><small className="d-block text-secondary">{candidato.correo}</small></td><td>{candidato.cargo}</td><td>{candidato.familia}</td><td><span className="count-pill">{cantidad}</span></td><td><div className="action-buttons justify-content-end"><button className="btn btn-sm btn-primary" onClick={() => onRequest(candidato)}>Nueva solicitud</button><button className="btn btn-sm btn-outline-secondary" onClick={() => onEdit(candidato)}>Editar</button></div></td></tr>;
          })}</tbody>
        </table></div>
        {!filtrados.length && <div className="empty-state">No se encontraron candidatos.</div>}
      </div>
    </div>
  );
}

export default CandidatesPage;
