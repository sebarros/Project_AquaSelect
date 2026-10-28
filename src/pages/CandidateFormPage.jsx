import { useState } from "react";
import Campo, { claseControl } from "../components/Campo";
import { validarCandidato, esValido } from "../utils/validators";
import { CARGOS, FAMILIAS_CARGO } from "../data/cargos";

const vacio = { nombre: "", correo: "", telefono: "", cargo: "", familia: "" };

function CandidateFormPage({
  candidato,
  evaluadores = [],
  evaluadorActual = "",
  onSave,
  onCancel
}) {
  const [form, setForm] = useState(candidato || vacio);
  const [evaluador, setEvaluador] = useState(evaluadorActual);
  const puedeAsignar = Boolean(candidato) && Boolean(evaluadorActual);
  const [enviado, setEnviado] = useState(false);
  const errores = validarCandidato(form);
  const visibles = enviado ? errores : {};

  function cambiar(campo, valor) {
    setForm((actual) => ({ ...actual, [campo]: valor }));
  }
  function guardar(event) {
    event.preventDefault();
    setEnviado(true);
    if (!esValido(errores)) return;
    onSave({
      ...form,
      nombre: form.nombre.trim(),
      correo: form.correo.trim(),
      ...(puedeAsignar ? { evaluador } : {})
    });
  }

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
            <div className="action-buttons mt-4">
              <button className="btn btn-primary">Guardar candidato</button>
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
