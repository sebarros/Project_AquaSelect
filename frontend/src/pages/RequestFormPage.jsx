import { useState } from "react";
import { createPortal } from "react-dom";
import "./VacancyDrawer.css";
import Campo, { claseControl } from "../components/Campo";
import { validarSolicitud, esValido } from "../utils/validators";
import { hoyISO } from "../utils/dates";
import { CARGOS, FAMILIAS_CARGO } from "../data/cargos";

function RequestFormPage({
  candidatos,
  candidatoInicial,
  solicitud = null,
  solicitudes = [],
  evaluadores,
  onSave,
  onCancel,
  drawer = false
}) {
  const editando = Boolean(solicitud);
  const candidatoBase = candidatoInicial || candidatos[0];
  const hoy = hoyISO();
  const [form, setForm] = useState(
    solicitud
      ? {
          id: solicitud.id,
          candidatoId: solicitud.candidatoId,
          cargo: solicitud.cargo,
          familia: solicitud.familia || "",
          fecha: solicitud.fecha,
          responsable: solicitud.responsable,
          observaciones: solicitud.observaciones || ""
        }
      : {
          candidatoId: candidatoBase?.id || "",
          cargo: candidatoBase?.cargo || "",
          familia: candidatoBase?.familia || "",
          fecha: hoy,
          responsable: evaluadores[0] || "",
          observaciones: ""
        }
  );
  const [guardando, setGuardando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [errorDuplicado, setErrorDuplicado] = useState("");
  const errores = validarSolicitud(form, hoy, solicitud?.fecha);
  const visibles = enviado ? errores : {};

  function seleccionarCandidato(id) {
    const candidato = candidatos.find((c) => c.id === Number(id));
    setForm((actual) => ({
      ...actual,
      candidatoId: id,
      cargo: candidato?.cargo || "",
      familia: candidato?.familia || ""
    }));
    setErrorDuplicado("");
  }

  async function guardar(event) {
    event.preventDefault();
    if (guardando) return;
    setEnviado(true);
    setErrorDuplicado("");
    if (!esValido(errores)) return;

    if (!editando) {
      const yaExiste = solicitudes.some((s) => s.candidatoId === Number(form.candidatoId));
      if (yaExiste) {
        setErrorDuplicado(
          "Este candidato ya tiene una solicitud registrada. No se puede crear otra solicitud para el mismo candidato."
        );
        return;
      }
    }

    setGuardando(true);
    try { await onSave(editando ? { ...form, fecha: solicitud.fecha, observaciones: solicitud.observaciones || "" } : form); } finally { setGuardando(false); }
  }

  const campos = (<>
            <div className="row g-3">
              <Campo id="candidatoId" label="Candidato" error={visibles.candidatoId}>
                <select
                  id="candidatoId"
                  className={claseControl("form-select", visibles.candidatoId)}
                  value={form.candidatoId}
                  disabled={editando}
                  onChange={(e) => seleccionarCandidato(e.target.value)}
                >
                  <option value="">Selecciona un candidato</option>
                  {candidatos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo id="cargo" label="Cargo" error={visibles.cargo}>
                <select
                  id="cargo"
                  className={claseControl("form-select", visibles.cargo)}
                  value={form.cargo}
                  disabled={!editando}
                  onChange={(e) => setForm({ ...form, cargo: e.target.value })}
                >
                  <option value="">Selecciona un cargo</option>
                  {[...new Set([...CARGOS, ...(form.cargo ? [form.cargo] : [])])].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {!editando && <small className="form-hint">
                  El cargo pertenece al perfil del candidato y no puede modificarse desde la
                  solicitud.
                </small>}
              </Campo>
              <Campo id="familia" label="Familia de cargo" error={visibles.familia}>
                <select
                  id="familia"
                  className={claseControl("form-select", visibles.familia)}
                  value={form.familia}
                  disabled={!editando}
                  onChange={(e) => setForm({ ...form, familia: e.target.value })}
                >
                  <option value="">Selecciona una familia</option>
                  {[...new Set([...FAMILIAS_CARGO, ...(form.familia ? [form.familia] : [])])].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {!editando && <small className="form-hint">
                  La familia de cargo se obtiene automáticamente desde el candidato.
                </small>}
              </Campo>
              <Campo id="fecha" label="Fecha de solicitud" error={visibles.fecha}>
                <input
                  id="fecha"
                  className={claseControl("form-control", visibles.fecha)}
                  type="date"
                  min={editando ? undefined : hoy}
                  readOnly={editando}
                  value={form.fecha}
                  onChange={(e) => !editando && setForm({ ...form, fecha: e.target.value })}
                />
              </Campo>
              <Campo id="responsable" label="Evaluador responsable" error={visibles.responsable}>
                <select
                  id="responsable"
                  className={claseControl("form-select", visibles.responsable)}
                  value={form.responsable}
                  onChange={(e) => setForm({ ...form, responsable: e.target.value })}
                >
                  {evaluadores.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </Campo>
              {!editando && <Campo id="observaciones" label="Observaciones" className="col-12">
                <textarea
                  id="observaciones"
                  className="form-control"
                  rows="4"
                  value={form.observaciones}
                  onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                  placeholder="Información general de la solicitud"
                ></textarea>
              </Campo>}
            </div>
            {errorDuplicado && (
              <div className="alert alert-warning mt-3 mb-0" role="alert">
                {errorDuplicado}
              </div>
            )}
  </>);

  if (drawer) return createPortal(
    <div className="vacancy-drawer-overlay request-drawer">
      <div className="vacancy-drawer-backdrop" onClick={guardando ? undefined : onCancel} />
      <section className="vacancy-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="request-drawer-title">
        <header className="vacancy-drawer-header">
          <div><p>SOLICITUDES</p><h2 id="request-drawer-title">{editando ? "Editar solicitud" : "Crear solicitud de evaluación"}</h2></div>
          <button type="button" className="vacancy-drawer-close" aria-label="Cerrar" disabled={guardando} onClick={onCancel}>×</button>
        </header>
        <form className="vacancy-drawer-form" onSubmit={guardar} noValidate>
          <div className="vacancy-drawer-scroll">
            <p className="candidate-drawer-intro">La solicitud conecta al candidato con el profesional responsable de la evaluación.</p>
            <div className="vacancy-drawer-field candidate-drawer-fields request-drawer-fields">{campos}</div>
          </div>
          <footer className="vacancy-drawer-footer">
            <button type="button" className="btn btn-outline-secondary" disabled={guardando} onClick={onCancel}>Cancelar</button>
            <button className="btn btn-primary" disabled={guardando}>{editando ? "Guardar cambios" : "Crear solicitud"}</button>
          </footer>
        </form>
      </section>
    </div>, document.body
  );

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">SOLICITUDES</p>
          <h1>{editando ? "Editar solicitud" : "Crear solicitud de evaluación"}</h1>
          <p>La solicitud conecta al candidato con el profesional responsable de la evaluación.</p>
        </div>
      </div>
      <div className="content-card">
        <div className="card-body p-4 p-md-5">
          <form onSubmit={guardar} noValidate>
            {campos}
            <div className="action-buttons mt-4">
              <button className="btn btn-primary">
                {editando ? "Guardar cambios" : "Crear solicitud"}
              </button>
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

export default RequestFormPage;
