import { useState } from "react";
import Campo, { claseControl } from "../components/Campo";
import { validarSolicitud, esValido } from "../utils/validators";
import { hoyISO } from "../utils/dates";

// Sirve para crear (solicitud = null) y para editar una solicitud existente.
function RequestFormPage({ candidatos, candidatoInicial, solicitud = null, evaluadores, onSave, onCancel }) {
  const editando = Boolean(solicitud);
  const candidatoBase = candidatoInicial || candidatos[0];
  const hoy = hoyISO();
  const [form, setForm] = useState(solicitud
    ? { id: solicitud.id, candidatoId: solicitud.candidatoId, cargo: solicitud.cargo, fecha: solicitud.fecha, responsable: solicitud.responsable, observaciones: solicitud.observaciones || "" }
    : { candidatoId: candidatoBase?.id || "", cargo: candidatoBase?.cargo || "", fecha: hoy, responsable: evaluadores[0] || "", observaciones: "" });
  const [enviado, setEnviado] = useState(false);
  const errores = validarSolicitud(form, hoy, solicitud?.fecha);
  const visibles = enviado ? errores : {};

  function seleccionarCandidato(id) {
    const candidato = candidatos.find((c) => c.id === Number(id));
    setForm((actual) => ({ ...actual, candidatoId: id, cargo: candidato?.cargo || "" }));
  }

  function guardar(event) {
    event.preventDefault();
    setEnviado(true);
    if (!esValido(errores)) return;
    onSave(form);
  }

  return <div className="container page-container">
    <div className="page-header"><div><p className="eyebrow">SOLICITUDES</p><h1>{editando ? "Editar solicitud" : "Crear solicitud de evaluación"}</h1><p>La solicitud conecta al candidato con el profesional responsable de la evaluación.</p></div></div>
    <div className="content-card"><div className="card-body p-4 p-md-5"><form onSubmit={guardar} noValidate><div className="row g-3">
      <Campo id="candidatoId" label="Candidato" error={visibles.candidatoId}><select id="candidatoId" className={claseControl("form-select", visibles.candidatoId)} value={form.candidatoId} disabled={editando} onChange={(e) => seleccionarCandidato(e.target.value)}><option value="">Selecciona un candidato</option>{candidatos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Campo>
      <Campo id="cargo" label="Cargo" error={visibles.cargo}><input id="cargo" className={claseControl("form-control", visibles.cargo)} value={form.cargo} onChange={(e) => setForm({ ...form, cargo: e.target.value })} /></Campo>
      <Campo id="fecha" label="Fecha de solicitud" error={visibles.fecha}><input id="fecha" className={claseControl("form-control", visibles.fecha)} type="date" min={hoy} value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></Campo>
      <Campo id="responsable" label="Evaluador responsable" error={visibles.responsable}><select id="responsable" className={claseControl("form-select", visibles.responsable)} value={form.responsable} onChange={(e) => setForm({ ...form, responsable: e.target.value })}>{evaluadores.map((item) => <option key={item}>{item}</option>)}</select></Campo>
      <Campo id="observaciones" label="Observaciones" className="col-12"><textarea id="observaciones" className="form-control" rows="4" value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} placeholder="Información general de la solicitud"></textarea></Campo>
    </div><div className="action-buttons mt-4"><button className="btn btn-primary">{editando ? "Guardar cambios" : "Crear solicitud"}</button><button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button></div></form></div></div>
  </div>;
}

export default RequestFormPage;
