import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import RequestFormPage from "./RequestFormPage";
import DashboardStats from "../components/DashboardStats";
import StatusBadge from "../components/StatusBadge";
import MenuAcciones from "../components/MenuAcciones";
import ConfirmarEliminar from "../components/ConfirmarEliminar";
import { filtrarSolicitudes, formatearId } from "../utils/filters";
import { ESTADOS } from "../data/constants";
import { ANALISTA } from "../data/roles";
import { api } from "../utils/api";
async function descargarDocumento(id,kind) { try { const {blob,filename}=await api.downloadEvaluation(id,kind); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=filename; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); } catch(e) { window.alert(e.message); } }
import RequestCvLink from "../components/RequestCvLink";

function SolicitudDetalle({ solicitud, candidatos, onClose }) {
  const candidato = candidatos.find((c) => c.id === solicitud.candidatoId);
  useEffect(() => {
    const cerrar = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", cerrar);
    return () => document.removeEventListener("keydown", cerrar);
  }, [onClose]);
  const campos = [
    ["ID de solicitud", formatearId(solicitud.id)],
    ["Candidato", solicitud.candidato],
    ["Correo del candidato", candidato?.correo || solicitud.correo || "No disponible"],
    ["Teléfono", candidato?.telefono || solicitud.telefono || "No disponible"],
    ["Cargo", solicitud.cargo],
    ["Familia de cargo", solicitud.familia],
    ["Fecha de solicitud", solicitud.fecha],
    ["Estado", solicitud.estado],
    ["Evaluador responsable", solicitud.responsable],
    ["Observaciones de la solicitud", solicitud.observaciones || "Sin observaciones"],
    ["Fecha de evaluación", solicitud.fechaEvaluacion || "Pendiente"],
    ["Resultado", solicitud.resultado || "Pendiente"]
  ];
  return createPortal(
    <div className="vacancy-drawer-overlay request-drawer">
      <div className="vacancy-drawer-backdrop" onClick={onClose} />
      <section className="vacancy-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="request-detail-title">
        <header className="vacancy-drawer-header">
          <div><p>SOLICITUDES</p><h2 id="request-detail-title">Ver detalle de solicitud #{formatearId(solicitud.id)}</h2></div>
          <button type="button" className="vacancy-drawer-close" aria-label="Cerrar" onClick={onClose}>×</button>
        </header>
        <div className="vacancy-drawer-scroll">
          <p className="candidate-drawer-intro">Detalle completo de la solicitud y sus antecedentes.</p>
          <div className="vacancy-drawer-grid">
            {campos.map(([label, value]) => <div className="detail-field" key={label} style={{minWidth:0, overflowWrap:"anywhere"}}><small>{label}</small><strong>{value}</strong></div>)}
            {[
              ["Informe", "informe", solicitud.informeAdjunto],
              ["Pauta de evaluación", "pauta", solicitud.pautaAdjunta]
            ].map(([label, kind, disponible]) => (
              <div className="detail-field" key={kind} style={{minWidth:0, overflowWrap:"anywhere"}}>
                <small>{label}</small>
                {disponible ? (
                  <button type="button" className="candidate-cv-link" style={{whiteSpace:"normal", textAlign:"left"}} onClick={() => descargarDocumento(solicitud.id, kind)}>Descargar {label.toLowerCase()}</button>
                ) : <strong className="text-secondary">No disponible</strong>}
              </div>
            ))}
          </div>
        </div>
        <footer className="vacancy-drawer-footer"><button type="button" className="btn btn-outline-secondary" onClick={onClose}>Volver</button></footer>
      </section>
    </div>, document.body
  );
}

function RequestsPage({ solicitudes, usuario, evaluadores = [], data, soloAsignadas = false, onEliminar = () => {}, candidatos = [], onSave = async () => false }) {
  const [pagina, setPagina] = useState(1);
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("Todos");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [responsable, setResponsable] = useState("Todos");
  const [porConsultar, setPorConsultar] = useState(null);
  const [porEditar, setPorEditar] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);
  const esAnalista = usuario.rol === ANALISTA;
  const responsables = [
    "Todos",
    ...new Set([...evaluadores, ...solicitudes.map((s) => s.responsable)])
  ];
  const listaFiltrada = useMemo(
    () =>
      filtrarSolicitudes(solicitudes, {
        busqueda,
        estado,
        fechaDesde,
        fechaHasta,
        responsable,
        soloDe: soloAsignadas ? usuario.nombre : null
      }),
    [
      solicitudes,
      busqueda,
      estado,
      fechaDesde,
      fechaHasta,
      responsable,
      soloAsignadas,
      usuario.nombre
    ]
  );
  const lista = useMemo(() => [...listaFiltrada].sort((a, b) => soloAsignadas ? (String(b.fecha ?? "").localeCompare(String(a.fecha ?? "")) || Number(b.id) - Number(a.id)) : Number(b.id) - Number(a.id)), [listaFiltrada, soloAsignadas]);
  const porPagina = 5;
  const totalPaginas = Math.max(1, Math.ceil(lista.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * porPagina;
  const visibles = lista.slice(inicio, inicio + porPagina);
  useEffect(() => {
    setPagina((actual) => Math.min(actual, totalPaginas));
  }, [totalPaginas]);
  const paginas = totalPaginas <= 5
    ? Array.from({ length: totalPaginas }, (_, i) => i + 1)
    : [...new Set([1, ...(paginaActual <= 3 ? [2, 3] : paginaActual >= totalPaginas - 2 ? [totalPaginas - 2, totalPaginas - 1] : [paginaActual - 1, paginaActual, paginaActual + 1]), totalPaginas])];
  function limpiar() {
    setPagina(1);
    setBusqueda("");
    setEstado("Todos");
    setFechaDesde("");
    setFechaHasta("");
    setResponsable("Todos");
  }
  function accionesDe(s) {
    if (esAnalista)
      return [
        { label: "Ver detalle", icono: "detalle", onClick: () => setPorConsultar(s.id) },
        { label: "Editar", icono: "editar", onClick: () => setPorEditar(s) },
        { label: "Eliminar", peligro: true, onClick: () => setPorEliminar(s) }
      ];
    return [{ label: "Ver detalle", icono: "detalle", onClick: () => setPorConsultar(s.id) }];
  }
  return (
    <div className={`dashboard-content requests-redesign${soloAsignadas ? " requests-assigned" : ""}`}>
      <div className="page-header">
        <div>
          <p className="eyebrow">SEGUIMIENTO OPERATIVO</p>
          <h1>Solicitudes</h1>
          <p>
            {soloAsignadas
              ? "Solicitudes de evaluación asignadas a tu perfil."
              : "Seguimiento y control de las evaluaciones psicolaborales creadas en el sistema."}
          </p>
        </div>
      </div>
      {data && <DashboardStats data={data} />}
      <div className="content-card">
        <div className="filter-grid p-3 border-bottom">
          <div>
            <label className="form-label filtro-titulo" htmlFor="f-busqueda">
              Búsqueda (candidato o cargo)
            </label>
            <input
              id="f-busqueda"
              className="form-control"
              value={busqueda}
              onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
              placeholder="Escribe para buscar"
            />
          </div>
          <div>
            <label className="form-label filtro-titulo" htmlFor="f-estado">
              Estado de la solicitud
            </label>
            <select
              id="f-estado"
              className="form-select"
              value={estado}
              onChange={(e) => { setEstado(e.target.value); setPagina(1); }}
            >
              <option>Todos</option>
              {ESTADOS.map((e) => (
                <option key={e}>{e}</option>
              ))}
            </select>
          </div>
          <fieldset className="filtro-fechas">
            <div className="filtro-fechas-campos">
              <div>
                <label className="form-label filtro-titulo" htmlFor="f-desde">
                  Fecha inicio
                </label>
                <input
                  id="f-desde"
                  className="form-control"
                  type="date"
                  value={fechaDesde}
                  max={fechaHasta || undefined}
                  onChange={(e) => { setFechaDesde(e.target.value); setPagina(1); }}
                />
              </div>
              <span className="filtro-separador" aria-hidden="true">
                –
              </span>
              <div>
                <label className="form-label filtro-titulo" htmlFor="f-hasta">
                  Fecha fin
                </label>
                <input
                  id="f-hasta"
                  className="form-control"
                  type="date"
                  value={fechaHasta}
                  min={fechaDesde || undefined}
                  onChange={(e) => { setFechaHasta(e.target.value); setPagina(1); }}
                />
              </div>
            </div>
          </fieldset>
          <div>
            <label className="form-label filtro-titulo" htmlFor="f-responsable">
              Evaluador responsable
            </label>
            <select
              id="f-responsable"
              className="form-select"
              value={responsable}
              onChange={(e) => { setResponsable(e.target.value); setPagina(1); }}
            >
              {responsables.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="filtro-limpiar">
            <button type="button" className="btn btn-outline-secondary" onClick={limpiar}>
              Limpiar
            </button>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 requests-cv-table requests-email-table requests-extra-table">
            <thead>
              <tr>
                <th>Candidato</th>
                <th>RUT</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Cargo</th>
                <th>Familia</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Responsable</th>
                <th>CV</th>
                <th>Fecha entrevista</th>
                <th>Fecha evaluación</th>
                <th>Informe</th>
                <th>Pauta de evaluación</th>
                <th>Resultado general</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.candidato}</strong>
                    <small className="d-block text-secondary">Solicitud #{formatearId(s.id)}</small>
                  </td>
                  <td>{s.rut || "-"}</td>
                  <td>{s.telefono || "-"}</td>
                  <td className="table-email">{s.correo || "—"}</td>
                  <td>{s.cargo}</td>
                  <td>{s.familia || "—"}</td>
                  <td>{s.fecha}</td>
                  <td>
                    <StatusBadge estado={s.estado} />
                  </td>
                  <td>{s.responsable}</td>
                  <td><RequestCvLink cvId={s.cvId} /></td>
                  <td>{s.entrevistaFecha?.replace("T", " ") || "-"}</td>
                  <td>{s.fechaEvaluacion || "-"}</td>
                  <td className="request-document-empty">{s.informeAdjunto ? <button type="button" className="candidate-cv-link" onClick={()=>descargarDocumento(s.id,"informe")}>Informe adjunto</button> : <span className="text-secondary">-</span>}</td>
                  <td className="request-document-empty">{s.pautaAdjunta ? <button type="button" className="candidate-cv-link" onClick={()=>descargarDocumento(s.id,"pauta")}>Pauta adjunta</button> : <span className="text-secondary">-</span>}</td>
                  <td><div style={{minWidth:180,maxWidth:300,whiteSpace:"normal",overflowWrap:"anywhere"}}>{s.resultado?.trim() || "-"}</div></td>
                  <td className="text-end">
                    <div className={soloAsignadas ? "request-evaluation-actions" : undefined}>
                    {soloAsignadas && (
                      <Link
                        className={`btn btn-sm ${s.estado === "Finalizada" ? "btn-success" : "btn-primary"} me-2`}
                        to={`/solicitudes/${s.id}/evaluacion`}
                      >
                        {s.estado === "Finalizada"
                          ? "Ver informe"
                          : "Evaluar"}
                      </Link>
                    )}
                    <MenuAcciones
                      etiqueta={`Acciones de la solicitud ${formatearId(s.id)}`}
                      acciones={accionesDe(s)}
                    />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!lista.length && (
          <div className="empty-state">No se encontraron solicitudes con esos filtros.</div>
        )}
        {<div className="requests-footer"><span aria-live="polite">Mostrando {lista.length ? inicio + 1 : 0}–{Math.min(inicio + porPagina, lista.length)} de {lista.length} solicitudes</span>
          <nav className="requests-pagination" aria-label="Paginación de solicitudes">
            <button type="button" aria-label="Primera página" disabled={paginaActual === 1} onClick={() => setPagina(1)}>|‹</button>
            <button type="button" aria-label="Página anterior" disabled={paginaActual === 1} onClick={() => setPagina(paginaActual - 1)}>‹</button>
            <div className="requests-page-numbers">
              {paginas.map((numero, i) => (
                <span className="requests-page-item" key={numero}>
                  {i > 0 && numero - paginas[i - 1] > 1 && <span className="requests-page-gap" aria-hidden="true">…</span>}
                  <button type="button" aria-label={`Página ${numero}`} aria-current={numero === paginaActual ? "page" : undefined} disabled={!lista.length} onClick={() => setPagina(numero)}>{numero}</button>
                </span>
              ))}
            </div>
            <button type="button" aria-label="Página siguiente" disabled={paginaActual === totalPaginas} onClick={() => setPagina(paginaActual + 1)}>›</button>
            <button type="button" aria-label="Última página" disabled={paginaActual === totalPaginas} onClick={() => setPagina(totalPaginas)}>›|</button>
          </nav><div className="requests-legend"><span> Pendiente</span><span> En proceso</span><span> Finalizada</span></div></div>}
      </div>
      {porConsultar !== null && listaFiltrada.some((s) => s.id === porConsultar) && (
        <SolicitudDetalle solicitud={listaFiltrada.find((s) => s.id === porConsultar)} candidatos={candidatos} onClose={() => setPorConsultar(null)} />
      )}
      {esAnalista && porEditar && (
        <RequestFormPage
          key={porEditar.id}
          drawer
          candidatos={candidatos}
          solicitud={porEditar}
          solicitudes={solicitudes}
          evaluadores={evaluadores}
          onCancel={() => setPorEditar(null)}
          onSave={async (datos) => {
            if (await onSave(datos)) setPorEditar(null);
          }}
        />
      )}
      {porEliminar && (
        <ConfirmarEliminar
          titulo="Eliminar solicitud"
          mensaje={`¿Seguro que quieres eliminar la solicitud #${formatearId(porEliminar.id)} de ${porEliminar.candidato}? Esta acción no se puede deshacer.`}
          onCancelar={() => setPorEliminar(null)}
          onConfirmar={() => {
            onEliminar(porEliminar.id);
            setPorEliminar(null);
          }}
        />
      )}
    </div>
  );
}
export default RequestsPage;
