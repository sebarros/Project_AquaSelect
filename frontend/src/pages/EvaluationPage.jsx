import { useState, useRef } from "react";
import "./EvaluationPage.css";
import Campo, { claseControl } from "../components/Campo";
import AsistenteIA from "../components/AsistenteIA";
import { ESTADOS } from "../data/constants";
import { validarEvaluacion, esValido } from "../utils/validators";
import { hoyISO } from "../utils/dates";
import { crearEntrevistaGoogle } from "../utils/googleCalendar";

function formatearSolicitudId(id) {
  return String(id).padStart(3, "0");
}

function formatearEntrevista(fecha) {
  if (!fecha) return "";
  return new Intl.DateTimeFormat("es-CL", { dateStyle: "full", timeStyle: "short" }).format(new Date(fecha));
}

function EvaluationPage({ solicitud, candidato, vacante, usuario, soloLectura = false, onSave, onCancel }) {
  const [archivos, setArchivos] = useState({});
  const [errorArchivo, setErrorArchivo] = useState("");
  const [guardando, setGuardando] = useState(false);
  function adjuntar(tipo, archivo) {
    if (!archivo) return;
    if (!(tipo === "DOCX" ? /\.docx?$/i : /\.xlsx?$/i).test(archivo.name) || !archivo.size || archivo.size > 5*1024*1024) { setErrorArchivo("Formato incorrecto o archivo superior a 5 MB."); return; }
    setErrorArchivo(""); setArchivos(a => ({...a, [tipo]:archivo}));
  }
  const [etapa, setEtapa] = useState(1);
  const hoy = hoyISO();
  const [form, setForm] = useState({
    fechaEvaluacion: solicitud?.fechaEvaluacion || hoy,
    resultado: solicitud?.resultado || "",
    estado: solicitud?.estado === "Pendiente" ? "En proceso" : solicitud?.estado || "En proceso",
    entrevistaFecha: solicitud?.entrevistaFecha || ""
  });
  const [entrevista, setEntrevista] = useState(() => solicitud?.entrevistaFecha ? { fechaInicio: solicitud.entrevistaFecha } : null);
  const agendaEnCurso = useRef(false);
  const [pendienteGuardarAgenda, setPendienteGuardarAgenda] = useState(false);
  const [agendando, setAgendando] = useState(false);
  const [errorEntrevista, setErrorEntrevista] = useState("");
  const [enviado, setEnviado] = useState(false);

  if (!solicitud) {
    return (
      <div className="container page-container">
        <div className="empty-state content-card">
          <div className="card-body p-5 text-center">
            <h2>Solicitud no encontrada</h2>
            <p className="text-secondary mb-4">La solicitud que intentas evaluar ya no está disponible.</p>
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Volver a mis solicitudes</button>
          </div>
        </div>
      </div>
    );
  }

   
  const textoCargo = [
    `Cargo: ${solicitud.cargo || ""}`,
    vacante?.requisitos?.length ? `Requisitos:\n- ${vacante.requisitos.join("\n- ")}` : ""
  ].filter(Boolean).join("\n");

  const errores = validarEvaluacion(form, hoy, solicitud.fechaEvaluacion);
  const visibles = enviado ? errores : {};

  async function agendar() {
    if (agendaEnCurso.current || guardando || (entrevista && !pendienteGuardarAgenda)) return;
    setErrorEntrevista("");
    if (!form.entrevistaFecha) {
      setErrorEntrevista("Selecciona la fecha y hora de la entrevista.");
      return;
    }
    agendaEnCurso.current = true;
    setAgendando(true);
    try {
      const resultado = entrevista || await crearEntrevistaGoogle({
        candidato: candidato?.nombre || solicitud.candidato,
        correoCandidato: candidato?.correo,
        correoEvaluador: usuario?.correo,
        fecha: form.entrevistaFecha,
        cargo: solicitud.cargo,
        solicitudId: solicitud.id
      });
      setEntrevista(resultado);
      setPendienteGuardarAgenda(true);
      const ok = await onSave({ id: solicitud.id, entrevistaFecha: form.entrevistaFecha,
        avanceEntrevista: true }, { permanecer: true });
      if (!ok) throw new Error("Google Calendar creó el evento, pero no se guardó en AquaSelect. Pulsa Reintentar registro para guardar sin crear otro evento.");
      setPendienteGuardarAgenda(false);
    } catch (error) {
      setErrorEntrevista(error.message || "No fue posible agendar la entrevista.");
    } finally {
      agendaEnCurso.current = false;
      setAgendando(false);
    }
  }

  async function guardar(event) {
    event.preventDefault();
    setEnviado(true);
    if (etapa === 1 || pendienteGuardarAgenda) return;
    if (etapa !== 1 && !esValido(errores)) return;
    if (guardando || agendaEnCurso.current) return;
    setGuardando(true);
    try { await onSave({ id: solicitud.id, resultado: form.resultado, fechaEvaluacion: hoy, pauta:archivos.DOCX, informe:archivos.XLSX }); } finally { setGuardando(false); }
  }

  return (
    <div className="container page-container evaluation-redesign">
      <div className="evaluation-header">
        <div><p className="eyebrow">EVALUACIÓN PSICOLABORAL · SOLICITUD #{formatearSolicitudId(solicitud.id)}</p>
          <h1>{soloLectura ? "Evaluación registrada" : "Registrar evaluación"}</h1>
          <p>{solicitud.candidato} · {solicitud.cargo}</p></div>
        <div className="evaluation-status"><small>ESTADO:</small>{ESTADOS.map(e => <span key={e} className={solicitud.estado === e ? "current" : ""} data-status={e}>● {e}</span>)}</div>
      </div>
      <nav className="evaluation-steps" aria-label="Etapas de evaluación">
        {[[1,"Contacto y Entrevista","Llamada y agenda Google Meet"], ...(!soloLectura ? [[2,"Análisis con IA","Análisis de CV y requisitos"]] : []), [3,"Entregables y Cierre","Resultado general"]].map(([n,t,d]) => <button key={n} type="button" aria-current={etapa === n ? "step" : undefined} className={etapa === n ? "active" : ""} onClick={() => setEtapa(n)}><span className="step-number">{n}</span><span><strong>{n}. {t}</strong><small>{d}</small></span>{n === 2 && <span className="step-optional">Opcional</span>}</button>)}
      </nav>
      <section hidden={etapa !== 1}>
      <div className="evaluation-contact">
        <div className="content-card evaluation-candidate"><h2>Datos del Candidato</h2><dl>
          {[["Nombre", candidato?.nombre || solicitud.candidato], ["RUT", candidato?.rut], ["Teléfono", candidato?.telefono], ["Correo", candidato?.correo], ["Cargo", solicitud.cargo], ["Ciudad", candidato?.ciudad], ["Postulación", candidato?.fechaPostulacion || solicitud.fecha], ["Familia", solicitud.familia]].map(([label,value]) => <div key={label}><dt>{label}:</dt><dd>{value || "No disponible"}</dd></div>)}
        </dl></div>
      <div className="content-card mb-4 interview-card">
        <div className="card-body p-4 p-md-5">
          <div className="interview-heading">
            <div>
              <p className="eyebrow">COORDINACIÓN DE ENTREVISTA</p>
              <h2>Agendar entrevista (Google Calendar + Google Meet)</h2>
              <p>Programa una entrevista de 30 minutos. Al confirmar, Google Calendar crea el evento y genera automáticamente Google Meet.</p>
            </div>

          </div>

          {!soloLectura && !entrevista && (
            <div className="row g-3 align-items-end">
              <Campo id="entrevistaFecha" label="Fecha y hora de la entrevista" className="col-12">
                <input id="entrevistaFecha" className="form-control" type="datetime-local" min={`${hoy}T00:00`} value={form.entrevistaFecha} onChange={(e) => setForm({ ...form, entrevistaFecha: e.target.value })} />
              </Campo>
              <div className="evaluation-agenda-actions"><button type="button" className="btn btn-primary interview-button" onClick={agendar} disabled={agendando || guardando}>{agendando ? "Conectando con Google..." : "Confirmar y Agendar Entrevista"}</button><button type="button" className="btn btn-primary interview-button" onClick={onCancel} disabled={guardando || agendando}>Volver</button></div>
            </div>
          )}

          {errorEntrevista && <div className="alert alert-danger mt-3 mb-0">{errorEntrevista}</div>}

          {entrevista && (
            <div className="interview-success mt-3">
              <div className="interview-success-icon">✓</div>
              <div className="flex-grow-1"><strong>{pendienteGuardarAgenda ? "Evento creado en Google Calendar; pendiente de guardar" : "Entrevista agendada correctamente"}</strong><span>{formatearEntrevista(entrevista.fechaInicio || form.entrevistaFecha)}</span><small>La invitación queda asociada al evento de Google Calendar.</small></div>
              <div className="d-flex gap-2 flex-wrap">
                {entrevista.htmlLink && <a className="btn btn-outline-primary" href={entrevista.htmlLink} target="_blank" rel="noreferrer">Ver Calendar</a>}
                {entrevista.meetLink && <a className="btn btn-primary" href={entrevista.meetLink} target="_blank" rel="noreferrer">Abrir Google Meet</a>}
              </div>
            </div>
          )}

          {soloLectura && !entrevista && <div className="interview-empty">No se registró una entrevista para esta solicitud.</div>}
          {!soloLectura && entrevista && <div className="d-flex justify-content-end flex-wrap gap-2 mt-3">{pendienteGuardarAgenda && <button type="button" className="btn btn-primary interview-button" onClick={agendar} disabled={agendando || guardando}>Reintentar registro</button>}<button type="button" className="btn btn-primary interview-button" onClick={onCancel} disabled={guardando || agendando}>Volver</button></div>}
        </div>
      </div>

      </div>

      </section>
      {!soloLectura && <section hidden={etapa !== 2}><AsistenteIA key={solicitud.id} cargoInicial={textoCargo} visualEvaluacion /></section>}
      <section hidden={etapa !== 3}>
      {!soloLectura && <div className="content-card evaluation-deliverables"><div className="evaluation-panel-heading"><h2>Documentación para el reclutador</h2><p>Respaldos de la evaluación psicolaboral.</p></div><div className="evaluation-deliverable-date row g-3"><Campo id="fechaEvaluacion" label="Fecha de evaluación" error={visibles.fechaEvaluacion}><input id="fechaEvaluacion" className={claseControl("form-control", visibles.fechaEvaluacion)} type="date" value={form.fechaEvaluacion} readOnly /></Campo></div><div className="evaluation-preview-grid">{[["DOCX", "Pauta de evaluación completada", "Formato Word (.doc, .docx)", "Seleccionar archivo Word", "o arrastra el documento aquí"],["XLSX", "Informe psicolaboral final", "Formato Excel (.xls, .xlsx)", "Seleccionar archivo Excel", "o arrastra el libro aquí"]].map(([type,title,format,hint,detail]) => <div className="evaluation-deliverable" key={type} onDragEnter={e => { if (Array.from(e.dataTransfer.types).includes("Files")) e.currentTarget.classList.add("is-file-dragging"); }} onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; if (Array.from(e.dataTransfer.types).includes("Files")) e.currentTarget.classList.add("is-file-dragging"); }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.classList.remove("is-file-dragging"); }} onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove("is-file-dragging"); adjuntar(type,e.dataTransfer.files[0]); }}><div className="evaluation-deliverable-head"><span className={`evaluation-file-icon ${type.toLowerCase()}`}>{type}</span><div><strong>{title}</strong><small>{format}</small></div><span className="evaluation-pending">{archivos[type] || (type === "DOCX" ? solicitud.pautaAdjunta : solicitud.informeAdjunto) ? "Listo" : "Opcional"}</span></div><label className="evaluation-deliverable-drop d-block" style={{cursor:"pointer",overflowWrap:"anywhere"}} onDragEnter={e => { if (Array.from(e.dataTransfer.types).includes("Files")) e.currentTarget.classList.add("is-file-dragging"); }} onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; if (Array.from(e.dataTransfer.types).includes("Files")) e.currentTarget.classList.add("is-file-dragging"); }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.classList.remove("is-file-dragging"); }} onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove("is-file-dragging"); }}><input type="file" className="visually-hidden" accept={type === "DOCX" ? ".doc,.docx" : ".xls,.xlsx"} onChange={e => {adjuntar(type,e.target.files[0]); e.target.value="";}} /><strong>{archivos[type]?.name || hint}</strong><small>{archivos[type] ? "Seleccionar otro archivo" : detail}</small></label></div>)}</div><p className="evaluation-preview-note">{errorArchivo || "Máximo 5 MB por archivo."}</p></div>}
      <div className="content-card evaluation-close">
        <div className="evaluation-panel-heading"><h2>Dictamen y Cierre de Evaluación</h2></div>
        <div className="card-body evaluation-close-body">
          <form onSubmit={guardar} noValidate>
            <fieldset disabled={soloLectura}>
              <div className="row g-3">
                {soloLectura && <Campo id="fechaEvaluacion" label="Fecha de evaluación" error={visibles.fechaEvaluacion}><input id="fechaEvaluacion" className={claseControl("form-control", visibles.fechaEvaluacion)} type="date" value={form.fechaEvaluacion} readOnly /></Campo>}

                <Campo id="resultado" label="Resultado general" className="col-12" error={visibles.resultado}><textarea id="resultado" className={claseControl("form-control", visibles.resultado)} rows="4" value={form.resultado} onChange={(e) => setForm({ ...form, resultado: e.target.value })} placeholder="Resultado general de la evaluación" /></Campo>

              </div>
            </fieldset>
            <div className="action-buttons evaluation-close-actions">{!soloLectura && <p className="evaluation-close-requirements">Puedes guardar avances. Requiere <strong>Pauta (.docx)</strong> e <strong>Informe (.xlsx)</strong> para finalizar.</p>}{!soloLectura && <button className="btn btn-primary" disabled={guardando}>{guardando ? "Guardando..." : "Guardar evaluación"}</button>}<button type="button" className="btn btn-outline-secondary" onClick={onCancel}>{soloLectura ? "Volver" : "Cancelar"}</button></div>
          </form>
        </div>
      </div></section>
    </div>
  );
}

export default EvaluationPage;
