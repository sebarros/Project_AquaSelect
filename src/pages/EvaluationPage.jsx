import { useState } from "react";

function EvaluationPage({ solicitud, onSave, onCancel }) {
  const [form, setForm] = useState({ fechaEvaluacion: solicitud?.fechaEvaluacion || new Date().toISOString().slice(0, 10), resultado: solicitud?.resultado || "", evaluacion: solicitud?.evaluacion || "", estado: solicitud?.estado === "Pendiente" ? "En proceso" : solicitud?.estado || "En proceso" });
  if (!solicitud) return null;

  function guardar(event) { event.preventDefault(); onSave({ id: solicitud.id, ...form }); }

  return <div className="container page-container narrow-page">
    <div className="page-header"><div><p className="eyebrow">EVALUACIÓN PSICOLABORAL</p><h1>Registrar evaluación</h1><p>{solicitud.candidato} · {solicitud.cargo}</p></div></div>
    <div className="content-card"><div className="card-body p-4 p-md-5"><form onSubmit={guardar}><div className="row g-3">
      <div className="col-md-6"><label className="form-label">Fecha de evaluación</label><input className="form-control" type="date" value={form.fechaEvaluacion} onChange={(e) => setForm({ ...form, fechaEvaluacion: e.target.value })} required /></div>
      <div className="col-md-6"><label className="form-label">Estado</label><select className="form-select" value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} required><option>Pendiente</option><option>En proceso</option><option>Finalizada</option></select></div>
      <div className="col-12"><label className="form-label">Resultado general</label><textarea className="form-control" rows="3" value={form.resultado} onChange={(e) => setForm({ ...form, resultado: e.target.value })} placeholder="Resultado general de la evaluación" required></textarea></div>
      <div className="col-12"><label className="form-label">Observaciones</label><textarea className="form-control" rows="5" value={form.evaluacion} onChange={(e) => setForm({ ...form, evaluacion: e.target.value })} placeholder="Observaciones generales de la evaluación" required></textarea></div>
    </div><div className="action-buttons mt-4"><button className="btn btn-primary">Guardar evaluación</button><button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button></div></form></div></div>
  </div>;
}

export default EvaluationPage;
