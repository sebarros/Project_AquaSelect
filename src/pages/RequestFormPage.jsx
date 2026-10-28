import { useState } from "react";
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
  onCancel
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

  function guardar(event) {
    event.preventDefault();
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

    onSave(form);
  }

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
                  disabled
                >
                  <option value="">Selecciona un cargo</option>
                  {CARGOS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <small className="form-hint">
                  El cargo pertenece al perfil del candidato y no puede modificarse desde la
                  solicitud.
                </small>
              </Campo>
              <Campo id="familia" label="Familia de cargo" error={visibles.familia}>
                <select
                  id="familia"
                  className={claseControl("form-select", visibles.familia)}
                  value={form.familia}
                  disabled
                >
                  <option value="">Selecciona una familia</option>
                  {FAMILIAS_CARGO.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <small className="form-hint">
                  La familia de cargo se obtiene automáticamente desde el candidato.
                </small>
              </Campo>
              <Campo id="fecha" label="Fecha de solicitud" error={visibles.fecha}>
                <input
                  id="fecha"
                  className={claseControl("form-control", visibles.fecha)}
                  type="date"
                  min={hoy}
                  value={form.fecha}
                  onChange={(e) => setForm({ ...form, fecha: e.target.value })}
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
              <Campo id="observaciones" label="Observaciones" className="col-12">
                <textarea
                  id="observaciones"
                  className="form-control"
                  rows="4"
                  value={form.observaciones}
                  onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                  placeholder="Información general de la solicitud"
                ></textarea>
              </Campo>
            </div>
            {errorDuplicado && (
              <div className="alert alert-warning mt-3 mb-0" role="alert">
                {errorDuplicado}
              </div>
            )}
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
