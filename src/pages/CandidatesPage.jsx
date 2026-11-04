import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { filtrarCandidatos } from "../utils/filters";

function CandidatesPage({ candidatos, solicitudes }) {
  const [busqueda, setBusqueda] = useState("");
  const [familia, setFamilia] = useState("Todas");
  const familias = ["Todas", ...new Set(candidatos.map((c) => c.familia))];
  const filtrados = useMemo(
    () => filtrarCandidatos(candidatos, { busqueda, familia }),
    [busqueda, familia, candidatos]
  );

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">RECLUTAMIENTO</p>
          <h1>Candidatos</h1>
          <p>Personas registradas que participan en un proceso de selección.</p>
        </div>
        <Link className="btn btn-primary btn-accion-header" to="/candidatos/nuevo">
          + Registrar candidato
        </Link>
      </div>

      <div className="content-card">
        <div className="filter-row p-3 border-bottom">
          <div>
            <label className="form-label filtro-titulo" htmlFor="c-busqueda">
              Búsqueda (nombre o cargo)
            </label>
            <input
              id="c-busqueda"
              className="form-control"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Escribe para buscar"
            />
          </div>
          <div>
            <label className="form-label filtro-titulo" htmlFor="c-familia">
              Familia de cargo
            </label>
            <select
              id="c-familia"
              className="form-select"
              value={familia}
              onChange={(e) => setFamilia(e.target.value)}
            >
              {familias.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="filtro-limpiar">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setBusqueda("");
                setFamilia("Todas");
              }}
            >
              Limpiar
            </button>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Candidato</th>
                <th>Cargo</th>
                <th>Familia</th>
                <th>Solicitudes</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((candidato) => {
                const cantidad = solicitudes.filter((s) => s.candidatoId === candidato.id).length;
                const tieneSolicitud = cantidad > 0;
                return (
                  <tr key={candidato.id}>
                    <td>
                      <strong>{candidato.nombre}</strong>
                      <small className="d-block text-secondary">{candidato.correo}</small>
                    </td>
                    <td>{candidato.cargo}</td>
                    <td>{candidato.familia}</td>
                    <td>
                      <span className="count-pill">{cantidad}</span>
                    </td>
                    <td className="acciones-candidatos">
                      <div className="action-buttons">
                        <Link
                          className={`btn btn-sm ${tieneSolicitud ? "btn-outline-secondary disabled" : "btn-primary"}`}
                          to={tieneSolicitud ? "#" : `/solicitudes/nueva?candidato=${candidato.id}`}
                          aria-disabled={tieneSolicitud}
                          onClick={(e) => {
                            if (tieneSolicitud) e.preventDefault();
                          }}
                        >
                          {tieneSolicitud ? "Solicitud registrada" : "Nueva solicitud"}
                        </Link>
                        <Link
                          className="btn btn-sm btn-outline-secondary"
                          to={`/candidatos/${candidato.id}/editar`}
                        >
                          Editar
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!filtrados.length && <div className="empty-state">No se encontraron candidatos.</div>}
      </div>
    </div>
  );
}

export default CandidatesPage;
