import { useState } from "react";
import Campo, { claseControl } from "../components/Campo";
import { ESTADOS } from "../data/initialData";
import { validarEvaluacion, esValido } from "../utils/validators";
import { hoyISO } from "../utils/dates";

function EvaluationPage({ solicitud, soloLectura = false, onSave, onCancel }) {
  const hoy = hoyISO();
  const [form, setForm] = useState({
    fechaEvaluacion: solicitud?.fechaEvaluacion || hoy,
    resultado: solicitud?.resultado || "",
    evaluacion: solicitud?.evaluacion || "",
    estado: solicitud?.estado === "Pendiente" ? "En proceso" : solicitud?.estado || "En proceso"
  });
  const [enviado, setEnviado] = useState(false);
  if (!solicitud) return null;
  const errores = validarEvaluacion(form, hoy, solicitud.fechaEvaluacion);
  const visibles = enviado ? errores : {};

  function guardar(event) {
    event.preventDefault();
    setEnviado(true);
    if (!esValido(errores)) return;
    onSave({ id: solicitud.id, ...form });
  }

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">EVALUACIÓN PSICOLABORAL</p>
          <h1>{soloLectura ? "Evaluación registrada" : "Registrar evaluación"}</h1>
          <p>
            {solicitud.candidato} · {solicitud.cargo}
          </p>
        </div>
      </div>
      {solicitud.observaciones && (
        <div className="info-panel mb-4">
          <strong>Observaciones de la solicitud</strong>
          <span>{solicitud.observaciones}</span>
        </div>
      )}
      <div className="content-card">
        <div className="card-body p-4 p-md-5">
          <form onSubmit={guardar} noValidate>
            <fieldset disabled={soloLectura}>
              <div className="row g-3">
                <Campo
                  id="fechaEvaluacion"
                  label="Fecha de evaluación"
                  error={visibles.fechaEvaluacion}
                >
                  <input
                    id="fechaEvaluacion"
                    className={claseControl("form-control", visibles.fechaEvaluacion)}
                    type="date"
                    min={hoy}
                    value={form.fechaEvaluacion}
                    onChange={(e) => setForm({ ...form, fechaEvaluacion: e.target.value })}
                  />
                </Campo>
                <Campo id="estado" label="Estado" error={visibles.estado}>
                  <select
                    id="estado"
                    className={claseControl("form-select", visibles.estado)}
                    value={form.estado}
                    onChange={(e) => setForm({ ...form, estado: e.target.value })}
                  >
                    {ESTADOS.map((e) => (
                      <option key={e}>{e}</option>
                    ))}
                  </select>
                </Campo>
                <Campo
                  id="resultado"
                  label="Resultado general"
                  className="col-12"
                  error={visibles.resultado}
                >
                  <textarea
                    id="resultado"
                    className={claseControl("form-control", visibles.resultado)}
                    rows="3"
                    value={form.resultado}
                    onChange={(e) => setForm({ ...form, resultado: e.target.value })}
                    placeholder="Resultado general de la evaluación"
                  ></textarea>
                </Campo>
                <Campo
                  id="evaluacion"
                  label="Observaciones"
                  className="col-12"
                  error={visibles.evaluacion}
                >
                  <textarea
                    id="evaluacion"
                    className={claseControl("form-control", visibles.evaluacion)}
                    rows="5"
                    value={form.evaluacion}
                    onChange={(e) => setForm({ ...form, evaluacion: e.target.value })}
                    placeholder="Observaciones generales de la evaluación"
                  ></textarea>
                </Campo>
              </div>
            </fieldset>
            <div className="action-buttons mt-4">
              {!soloLectura && <button className="btn btn-primary">Guardar evaluación</button>}
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
                {soloLectura ? "Volver" : "Cancelar"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EvaluationPage;
