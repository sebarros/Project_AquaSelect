import { useEffect, useState } from "react";

const vacio = { nombre: "", correo: "", telefono: "", cargo: "", familia: "" };

function CandidateFormPage({ candidato, onSave, onCancel }) {
  const [form, setForm] = useState(candidato || vacio);
  useEffect(() => setForm(candidato || vacio), [candidato]);
  function cambiar(campo, valor) { setForm((actual) => ({ ...actual, [campo]: valor })); }
  function guardar(event) { event.preventDefault(); onSave(form); }

  return <div className="container page-container narrow-page">
    <div className="page-header"><div><p className="eyebrow">CANDIDATOS</p><h1>{candidato ? "Editar candidato" : "Registrar candidato"}</h1><p>Ingresa solo la información ficticia necesaria para el MVP.</p></div></div>
    <div className="content-card"><div className="card-body p-4 p-md-5"><form onSubmit={guardar}><div className="row g-3">
      <div className="col-md-6"><label className="form-label">Nombre completo</label><input className="form-control" value={form.nombre} onChange={(e) => cambiar("nombre", e.target.value)} required /></div>
      <div className="col-md-6"><label className="form-label">Correo</label><input className="form-control" type="email" value={form.correo} onChange={(e) => cambiar("correo", e.target.value)} required /></div>
      <div className="col-md-6"><label className="form-label">Teléfono</label><input className="form-control" value={form.telefono} onChange={(e) => cambiar("telefono", e.target.value)} required /></div>
      <div className="col-md-6"><label className="form-label">Cargo al que postula</label><input className="form-control" value={form.cargo} onChange={(e) => cambiar("cargo", e.target.value)} required /></div>
      <div className="col-md-6"><label className="form-label">Familia de cargo</label><input className="form-control" value={form.familia} onChange={(e) => cambiar("familia", e.target.value)} required /></div>
    </div><div className="action-buttons mt-4"><button className="btn btn-primary">Guardar candidato</button><button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button></div></form></div></div>
  </div>;
}

export default CandidateFormPage;
