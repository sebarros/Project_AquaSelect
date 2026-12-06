import { api } from "../utils/api";
import CandidateFormPage from "./CandidateFormPage";
import ListPagination, { usePagination } from "../components/ListPagination";
import { useMemo, useState } from "react";
import RequestFormPage from "./RequestFormPage";
import { filtrarCandidatos, formatearId } from "../utils/filters";

function CandidatesPage({ candidatos, solicitudes, evaluadores, onSave, onSaveRequest }) {
  const [cvError, setCvError] = useState("");
  async function descargarCv(candidato) {
    setCvError("");
    try {
      const blob = await api.downloadCv(candidato.cvId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = candidato.cvNombre || "curriculum.pdf";
      document.body.appendChild(link);
      link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { setCvError(error.message); }
  }
  const [solicitudId, setSolicitudId] = useState(null);
  const candidatoSolicitud = candidatos.find((c) => c.id === solicitudId);
  const [editarId, setEditarId] = useState(null);
  const candidatoEditar = candidatos.find((c) => c.id === editarId);
  const activa = candidatoEditar && solicitudes.find((s) => s.candidatoId === candidatoEditar.id && s.estado !== "Finalizada");
  const [crearAbierto, setCrearAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [familia, setFamilia] = useState("Todas");
  const familias = ["Todas", ...new Set(candidatos.map((c) => c.familia))];
  const filtrados = useMemo(
    () => [...filtrarCandidatos(candidatos, { busqueda, familia })].sort((a, b) =>
      Number(b.id) - Number(a.id)
    ),
    [busqueda, familia, candidatos]
  );

  const pagination = usePagination(filtrados, 8);
  const { visibles, setPagina } = pagination;

  return (
    <div className="dashboard-content requests-redesign candidates-redesign">
      <div className="page-header">
        <div>
          <p className="eyebrow">RECLUTAMIENTO</p>
          <h1>Candidatos</h1>
          <p>Personas registradas que participan en un proceso de selección.</p>
        </div>
        <button type="button" className="btn btn-primary btn-accion-header" onClick={() => setCrearAbierto(true)}>
          + Crear candidato
        </button>
        {candidatoSolicitud && <RequestFormPage key={candidatoSolicitud.id} drawer candidatos={candidatos} candidatoInicial={candidatoSolicitud} solicitudes={solicitudes} evaluadores={evaluadores} onCancel={() => setSolicitudId(null)} onSave={async (datos) => { if (await onSaveRequest(datos)) setSolicitudId(null); }} />}
        {crearAbierto && <CandidateFormPage candidato={null} drawer onCancel={() => setCrearAbierto(false)} onSave={async (datos) => { if (await onSave(datos)) setCrearAbierto(false); }} />}
        {candidatoEditar && <CandidateFormPage key={candidatoEditar.id} candidato={candidatoEditar} evaluadores={evaluadores} evaluadorActual={activa?.responsable || ""} drawer onCancel={() => setEditarId(null)} onSave={async (datos) => { if (await onSave(datos)) setEditarId(null); }} />}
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
              onChange={(e) => { setPagina(1); setBusqueda(e.target.value); }}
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
              onChange={(e) => { setPagina(1); setFamilia(e.target.value); }}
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
                setPagina(1); setBusqueda("");
                setFamilia("Todas");
              }}
            >
              Limpiar
            </button>
          </div>
        </div>
        {cvError && <div className="alert alert-danger m-3" role="alert">{cvError}</div>}
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Candidato</th>
                <th>RUT</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Cargo</th>
                <th>Familia</th>
                <th>CV</th>
                <th>Fecha de postulación</th>
                <th className="text-center">Solicitudes</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((candidato) => {
                const cantidad = solicitudes.filter((s) => s.candidatoId === candidato.id).length;
                const tieneSolicitud = cantidad > 0;
                return (
                  <tr key={candidato.id}>
                    <td>
                      <strong>{candidato.nombre}</strong>
                      <small className="d-block text-secondary">Candidato #{formatearId(candidato.id)}</small>
                    </td>
                    <td>{candidato.rut || "-"}</td>
                    <td>{candidato.telefono || "-"}</td>
                    <td className="table-email">{candidato.correo || "—"}</td>
                    <td>{candidato.cargo}</td>
                    <td>{candidato.familia}</td>
                    <td>{candidato.cvId ? <button type="button" className="candidate-cv-link" onClick={() => descargarCv(candidato)} title={candidato.cvNombre}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 11.5 12 20.5a6 6 0 0 1-8.5-8.5l10-10a4 4 0 0 1 5.7 5.7l-10 10a2 2 0 0 1-2.8-2.8l9-9"/></svg> CV adjunto</button> : <span className="text-secondary">—</span>}</td>
                    <td>{candidato.fechaPostulacion ? candidato.fechaPostulacion.split("-").reverse().join("/") : "Sin fecha"}</td>
                    <td className="text-center">
                      <span className="count-pill">{cantidad}</span>
                    </td>
                    <td className="acciones-candidatos">
                      <div className="action-buttons">
                        <button
                          type="button"
                          className={`btn btn-sm ${tieneSolicitud ? "btn-outline-secondary disabled" : "btn-primary"}`}
                          disabled={tieneSolicitud}
                          onClick={() => setSolicitudId(candidato.id)}
                        >
                          {tieneSolicitud ? "Solicitud registrada" : "Nueva solicitud"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => setEditarId(candidato.id)}
                        >
                          Editar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!filtrados.length && <div className="empty-state">No se encontraron candidatos.</div>}
        <ListPagination nombre="candidatos" pagination={pagination} />
      </div>
    </div>
  );
}

export default CandidatesPage;
