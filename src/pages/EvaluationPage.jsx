import { useState } from "react";
import Campo, { claseControl } from "../components/Campo";
import AsistenteIA from "../components/AsistenteIA";
import { ESTADOS } from "../data/initialData";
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
  const hoy = hoyISO();
  const [form, setForm] = useState({
    fechaEvaluacion: solicitud?.fechaEvaluacion || hoy,
    resultado: solicitud?.resultado || "",
    evaluacion: solicitud?.evaluacion || "",
    estado: solicitud?.estado === "Pendiente" ? "En proceso" : solicitud?.estado || "En proceso",
    entrevistaFecha: solicitud?.entrevistaFecha || ""
  });
  const [entrevista, setEntrevista] = useState(solicitud?.entrevista || null);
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

  // Texto inicial para el asistente de IA: cargo + requisitos de la vacante (si existe).
  const textoCargo = [
    `Cargo: ${solicitud.cargo || ""}`,
    vacante?.requisitos?.length ? `Requisitos:\n- ${vacante.requisitos.join("\n- ")}` : ""
  ].filter(Boolean).join("\n");

  const errores = validarEvaluacion(form, hoy, solicitud.fechaEvaluacion);
  const visibles = enviado ? errores : {};

  async function agendar() {
    setErrorEntrevista("");
    if (!form.entrevistaFecha) {
      setErrorEntrevista("Selecciona la fecha y hora de la entrevista.");
      return;
    }
    setAgendando(true);
    try {
      const resultado = await crearEntrevistaGoogle({
        candidato: candidato?.nombre || solicitud.candidato,
        correoCandidato: candidato?.correo,
        correoEvaluador: usuario?.correo,
        fecha: form.entrevistaFecha,
        cargo: solicitud.cargo,
        solicitudId: solicitud.id
      });
      setEntrevista(resultado);
    } catch (error) {
      setErrorEntrevista(error.message || "No fue posible agendar la entrevista.");
    } finally {
      setAgendando(false);
    }
  }

  function guardar(event) {
    event.preventDefault();
    setEnviado(true);
    if (!esValido(errores)) return;
    onSave({ id: solicitud.id, ...form, entrevista });
  }

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">EVALUACIÓN PSICOLABORAL</p>
          <h1>{soloLectura ? "Evaluación registrada" : "Registrar evaluación"}</h1>
          <p>{solicitud.candidato} · {solicitud.cargo}</p>
        </div>
      </div>

      <div className="evaluation-summary content-card mb-4">
        <div className="card-body p-4">
          <div className="row g-3">
            <div className="col-md-4"><small className="detail-label">Candidato</small><strong className="detail-value">{candidato?.nombre || solicitud.candidato}</strong><span className="detail-secondary">{candidato?.correo || "Correo no disponible"}</span></div>
            <div className="col-md-4"><small className="detail-label">Cargo</small><strong className="detail-value">{solicitud.cargo || "Sin cargo"}</strong><span className="detail-secondary">{solicitud.familia || "Sin familia de cargo"}</span></div>
            <div className="col-md-4"><small className="detail-label">Evaluador responsable</small><strong className="detail-value">{solicitud.responsable || usuario?.nombre || "Sin asignar"}</strong><span className="detail-secondary">Solicitud #{formatearSolicitudId(solicitud.id)}</span></div>
          </div>
        </div>
      </div>

      {solicitud.observaciones && <div className="info-panel mb-4"><strong>Observaciones de la solicitud</strong><span>{solicitud.observaciones}</span></div>}

      {!soloLectura && <AsistenteIA key={solicitud.id} cargoInicial={textoCargo} />}

      <div className="content-card mb-4 interview-card">
        <div className="card-body p-4 p-md-5">
          <div className="interview-heading">
            <div>
              <p className="eyebrow">COORDINACIÓN DE ENTREVISTA</p>
              <h2>Agendar entrevista</h2>
              <p>Programa una entrevista de 30 minutos. Al confirmar, Google Calendar crea el evento y genera automáticamente Google Meet.</p>
            </div>
            <div className="interview-brand">G<br /><span>Meet</span></div>
          </div>

          {!soloLectura && !entrevista && (
            <div className="row g-3 align-items-end">
              <Campo id="entrevistaFecha" label="Fecha y hora de la entrevista" className="col-lg-8">
                <input id="entrevistaFecha" className="form-control" type="datetime-local" min={`${hoy}T00:00`} value={form.entrevistaFecha} onChange={(e) => setForm({ ...form, entrevistaFecha: e.target.value })} />
              </Campo>
              <div className="col-lg-4"><button type="button" className="btn btn-primary w-100 interview-button" onClick={agendar} disabled={agendando}>{agendando ? "Conectando con Google..." : "Agendar entrevista"}</button></div>
            </div>
          )}

          {errorEntrevista && <div className="alert alert-danger mt-3 mb-0">{errorEntrevista}</div>}

          {entrevista && (
            <div className="interview-success mt-3">
              <div className="interview-success-icon">✓</div>
              <div className="flex-grow-1"><strong>Entrevista agendada correctamente</strong><span>{formatearEntrevista(entrevista.fechaInicio || form.entrevistaFecha)}</span><small>La invitación queda asociada al evento de Google Calendar.</small></div>
              <div className="d-flex gap-2 flex-wrap">
                {entrevista.htmlLink && <a className="btn btn-outline-primary" href={entrevista.htmlLink} target="_blank" rel="noreferrer">Ver Calendar</a>}
                {entrevista.meetLink && <a className="btn btn-primary" href={entrevista.meetLink} target="_blank" rel="noreferrer">Abrir Google Meet</a>}
              </div>
            </div>
          )}

          {soloLectura && !entrevista && <div className="interview-empty">No se registró una entrevista para esta solicitud.</div>}
        </div>
      </div>

      <div className="content-card">
        <div className="card-body p-4 p-md-5">
          <form onSubmit={guardar} noValidate>
            <fieldset disabled={soloLectura}>
              <div className="row g-3">
                <Campo id="fechaEvaluacion" label="Fecha de evaluación" error={visibles.fechaEvaluacion}><input id="fechaEvaluacion" className={claseControl("form-control", visibles.fechaEvaluacion)} type="date" min={hoy} value={form.fechaEvaluacion} onChange={(e) => setForm({ ...form, fechaEvaluacion: e.target.value })} /></Campo>
                <Campo id="estado" label="Estado" error={visibles.estado}><select id="estado" className={claseControl("form-select", visibles.estado)} value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })}>{ESTADOS.map((e) => <option key={e}>{e}</option>)}</select></Campo>
                <Campo id="resultado" label="Resultado general" className="col-12" error={visibles.resultado}><textarea id="resultado" className={claseControl("form-control", visibles.resultado)} rows="3" value={form.resultado} onChange={(e) => setForm({ ...form, resultado: e.target.value })} placeholder="Resultado general de la evaluación" /></Campo>
                <Campo id="evaluacion" label="Observaciones" className="col-12" error={visibles.evaluacion}><textarea id="evaluacion" className={claseControl("form-control", visibles.evaluacion)} rows="5" value={form.evaluacion} onChange={(e) => setForm({ ...form, evaluacion: e.target.value })} placeholder="Observaciones generales de la evaluación" /></Campo>
              </div>
            </fieldset>
            <div className="action-buttons mt-4">{!soloLectura && <button className="btn btn-primary">Guardar evaluación</button>}<button type="button" className="btn btn-outline-secondary" onClick={onCancel}>{soloLectura ? "Volver" : "Cancelar"}</button></div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EvaluationPage;
