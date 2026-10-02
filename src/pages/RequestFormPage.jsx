import { useState } from "react";

function RequestFormPage({ candidatos, candidatoInicial, evaluadores, onSave, onCancel }) {
  const candidatoBase = candidatoInicial || candidatos[0];
  const [form, setForm] = useState({ candidatoId: candidatoBase?.id || "", cargo: candidatoBase?.cargo || "", fecha: new Date().toISOString().slice(0, 10), responsable: evaluadores[0] || "", observaciones: "" });

  function seleccionarCandidato(id) {
    const candidato = candidatos.find((c) => c.id === Number(id));
    setForm((actual) => ({ ...actual, candidatoId: id, cargo: candidato?.cargo || "" }));
  }

  function guardar(event) { event.preventDefault(); onSave(form); }

  return <div className="container page-container narrow-page">
    <div className="page-header"><div><p className="eyebrow">SOLICITUDES</p><h1>Crear solicitud de evaluación</h1><p>La solicitud conecta al candidato con el profesional responsable de la evaluación.</p></div></div>
    <div className="content-card"><div className="card-body p-4 p-md-5"><form onSubmit={guardar}><div className="row g-3">
      <div className="col-md-6"><label className="form-label">Candidato</label><select className="form-select" value={form.candidatoId} onChange={(e) => seleccionarCandidato(e.target.value)} required>{candidatos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></div>
      <div className="col-md-6"><label className="form-label">Cargo</label><input className="form-control" value={form.cargo} onChange={(e) => setForm({ ...form, cargo: e.target.value })} required /></div>
      <div className="col-md-6"><label className="form-label">Fecha de solicitud</label><input className="form-control" type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} required /></div>
      <div className="col-md-6"><label className="form-label">Responsable</label><select className="form-select" value={form.responsable} onChange={(e) => setForm({ ...form, responsable: e.target.value })} required>{evaluadores.map((item) => <option key={item}>{item}</option>)}</select></div>
      <div className="col-12"><label className="form-label">Observaciones</label><textarea className="form-control" rows="4" value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} placeholder="Información general de la solicitud"></textarea></div>
    </div><div className="action-buttons mt-4"><button className="btn btn-primary">Crear solicitud</button><button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button></div></form></div></div>
  </div>;
}

export default RequestFormPage;
