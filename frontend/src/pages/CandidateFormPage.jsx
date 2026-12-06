import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import "./VacancyDrawer.css";
import Campo, { claseControl } from "../components/Campo";
import { validarCandidato, esValido } from "../utils/validators";
import { CARGOS, FAMILIAS_CARGO } from "../data/cargos";

const vacio = { nombre: "", correo: "", telefono: "", cargo: "", familia: "" };

function CandidateFormPage({
  candidato,
  evaluadores = [],
  evaluadorActual = "",
  onSave,
  onCancel,
  drawer = false
}) {
  const [form, setForm] = useState(candidato || vacio);
  const [evaluador, setEvaluador] = useState(evaluadorActual);
  const puedeAsignar = Boolean(candidato) && Boolean(evaluadorActual);
  const [cvFile, setCvFile] = useState(null);
  const [cvError, setCvError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  function seleccionarCv(file) {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) || file.size === 0 || file.size > 5 * 1024 * 1024) {
      setCvError("Selecciona un PDF de hasta 5 MB.");
      return;
    }
    setCvError("");
    setCvFile(file);
  }
  const [enviado, setEnviado] = useState(false);
  const errores = validarCandidato(form);
  const visibles = enviado ? errores : {};

  function cambiar(campo, valor) {
    setForm((actual) => ({ ...actual, [campo]: valor }));
  }
  async function guardar(event) {
    event.preventDefault();
    setEnviado(true);
    if (!candidato && !cvFile) {
      setCvError(cvError || "Debes adjuntar tu CV en PDF.");
      return;
    }
    if (!esValido(errores) || cvError || saving) return;
    setSaving(true);
    try { await onSave({
      ...form,
      nombre: form.nombre.trim(),
      correo: form.correo.trim(),
      ...(puedeAsignar ? { evaluador } : {}),
      ...(!candidato && cvFile ? { cvFile } : {})
    }); } finally { setSaving(false); }
  }

  useEffect(() => {
    if (!drawer) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [drawer]);

  const campos = (
    <div className="row g-3">
              <Campo id="nombre" label="Nombre completo" error={visibles.nombre}>
                <input
                  id="nombre"
                  className={claseControl("form-control", visibles.nombre)}
                  value={form.nombre}
                  onChange={(e) => cambiar("nombre", e.target.value)}
                />
              </Campo>
              <Campo id="correo" label="Correo" error={visibles.correo}>
                <input
                  id="correo"
                  className={claseControl("form-control", visibles.correo)}
                  type="email"
                  value={form.correo}
                  onChange={(e) => cambiar("correo", e.target.value)}
                />
              </Campo>
              <Campo id="telefono" label="Teléfono" error={visibles.telefono}>
                <input
                  id="telefono"
                  className={claseControl("form-control", visibles.telefono)}
                  value={form.telefono}
                  onChange={(e) => cambiar("telefono", e.target.value)}
                  placeholder="+56 9 5555 1234"
                />
              </Campo>
              <Campo id="cargo" label="Cargo al que postula" error={visibles.cargo}>
                <select
                  id="cargo"
                  className={claseControl("form-select", visibles.cargo)}
                  value={form.cargo}
                  onChange={(e) => cambiar("cargo", e.target.value)}
                >
                  <option value="">Selecciona un cargo</option>
                  {CARGOS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo id="familia" label="Familia de cargo" error={visibles.familia}>
                <select
                  id="familia"
                  className={claseControl("form-select", visibles.familia)}
                  value={form.familia}
                  onChange={(e) => cambiar("familia", e.target.value)}
                >
                  <option value="">Selecciona una familia</option>
                  {FAMILIAS_CARGO.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo id="fechaPostulacion" label="Fecha de postulación">
                <input id="fechaPostulacion" className="form-control" readOnly
                  value={candidato ? (candidato.fechaPostulacion ? candidato.fechaPostulacion.split("-").reverse().join("/") : "Sin fecha") : new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date()).replace(/-/g, "/")}
                  style={{ backgroundColor: "#f1f5f9" }} />
              </Campo>
              {!candidato && <Campo id="candidate-cv" label={<><span>Curriculum vitae *</span><span className="candidate-cv-meta">Obligatorio · PDF (máx. 5 MB)</span></>} className="col-12 candidate-cv-section" error={cvError}>
                <div className={`candidate-cv-drop ${dragging ? "is-dragging" : ""}`}
                  onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setDragging(false); if (!saving) seleccionarCv(e.dataTransfer.files[0]); }}>
                  <input id="candidate-cv" type="file" accept=".pdf,application/pdf" className="visually-hidden" disabled={saving}
                    onChange={(e) => { seleccionarCv(e.target.files[0]); e.target.value = ""; }} />
                  <label htmlFor="candidate-cv" className="candidate-cv-select">
                    <span className="candidate-cv-icon"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 11.5 12 20.5a6 6 0 0 1-8.5-8.5l10-10a4 4 0 0 1 5.7 5.7l-10 10a2 2 0 0 1-2.8-2.8l9-9"/></svg></span>
                    <span className="candidate-cv-copy">Haz clic para adjuntar CV en PDF<small>O arrastra el archivo aquí</small></span>
                  </label>
                  {cvFile && <div className="candidate-cv-selected"><span>{cvFile.name}</span><button type="button" className="btn btn-sm btn-outline-secondary" disabled={saving} onClick={() => { setCvFile(null); setCvError(""); }}>Quitar</button></div>}
                </div>
              </Campo>}
              {candidato && (
                <Campo id="evaluador" label="Evaluador asignado">
                  <select
                    id="evaluador"
                    className="form-select"
                    value={evaluador}
                    disabled={!puedeAsignar}
                    onChange={(e) => setEvaluador(e.target.value)}
                  >
                    {!puedeAsignar && <option value="">Sin solicitud activa</option>}
                    {evaluadores.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                  <small className="form-hint">
                    {puedeAsignar
                      ? "Se aplica a las solicitudes no finalizadas de este candidato."
                      : "Este candidato no tiene solicitudes activas; crea una solicitud para asignarle evaluador."}
                  </small>
                </Campo>
              )}
            </div>
  );

  if (drawer) return createPortal(
    <div className="vacancy-drawer-overlay candidate-drawer">
      <div className="vacancy-drawer-backdrop" onClick={onCancel} />
      <section className="vacancy-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="candidate-drawer-title">
        <header className="vacancy-drawer-header">
          <div><p>CANDIDATOS</p><h2 id="candidate-drawer-title">{candidato ? "Editar candidato" : "Registrar candidato"}</h2></div>
          <button type="button" className="vacancy-drawer-close" aria-label="Cerrar" onClick={onCancel}>×</button>
        </header>
        <form className="vacancy-drawer-form" onSubmit={guardar} noValidate>
          <div className="vacancy-drawer-scroll">
            <p className="candidate-drawer-intro">Ingresa solo la información ficticia necesaria para el MVP.</p>
            <div className="vacancy-drawer-field candidate-drawer-fields">{campos}</div>
          </div>
          <footer className="vacancy-drawer-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>
            <button className="btn btn-primary" disabled={saving}>{saving ? "Guardando..." : "Guardar candidato"}</button>
          </footer>
        </form>
      </section>
    </div>, document.body
  );

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">CANDIDATOS</p>
          <h1>{candidato ? "Editar candidato" : "Registrar candidato"}</h1>
          <p>Ingresa solo la información ficticia necesaria para el MVP.</p>
        </div>
      </div>
      <div className="content-card">
        <div className="card-body p-4 p-md-5">
          <form onSubmit={guardar} noValidate>
            {campos}
            <div className="action-buttons mt-4">
              <button className="btn btn-primary" disabled={saving}>{saving ? "Guardando..." : "Guardar candidato"}</button>
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CandidateFormPage;
