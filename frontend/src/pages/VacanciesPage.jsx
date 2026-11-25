import { useMemo, useState } from "react";
import { CARGOS, FAMILIAS_CARGO } from "../data/cargos";
import { listaVacanteATextarea, textareaAListaVacante } from "../utils/vacancies";

const vacanteVacia = {
  titulo: "", area: "", ubicacion: "", modalidad: "Híbrida", jornada: "Jornada completa",
  tipoContrato: "Indefinido", cupos: 1, salario: "", descripcion: "", responsabilidades: "", requisitos: "", beneficios: "", estado: "Borrador"
};

function VacanciesPage({ vacantes, onSave, onDelete }) {
  const [form, setForm] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("Todas");
  const [eliminar, setEliminar] = useState(null);
  const [errorForm, setErrorForm] = useState("");
  const lista = useMemo(() => vacantes.filter((v) => {
    const texto = `${v.titulo} ${v.area} ${v.ubicacion}`.toLowerCase();
    return texto.includes(busqueda.toLowerCase()) && (filtro === "Todas" || v.estado === filtro);
  }), [vacantes, busqueda, filtro]);

  function cambiar(campo, valor) { setForm((actual) => ({ ...actual, [campo]: valor })); }

  function editarVacante(vacante) {
    // Los textarea trabajan con texto; el modelo de vacantes conserva arreglos.
    setForm({
      ...vacante,
      responsabilidades: listaVacanteATextarea(vacante.responsabilidades),
      requisitos: listaVacanteATextarea(vacante.requisitos),
      beneficios: listaVacanteATextarea(vacante.beneficios)
    });
  }

  function guardar(event) {
    event.preventDefault();
    const faltantes = [
      ["nombre del cargo", form.titulo], ["área", form.area], ["ubicación", form.ubicacion],
      ["descripción", form.descripcion], ["requisitos", form.requisitos]
    ].filter(([, valor]) => !String(valor).trim()).map(([nombre]) => nombre);
    if (faltantes.length) { setErrorForm(`Completa los campos obligatorios: ${faltantes.join(", ")}.`); return; }
    const cupos = Number(form.cupos);
    if (!Number.isInteger(cupos) || cupos < 1) { setErrorForm("Los cupos deben ser un número entero de 1 o más."); return; }
    setErrorForm("");
    onSave({
      ...form,
      cupos,
      titulo: form.titulo.trim(),
      area: form.area.trim(),
      ubicacion: form.ubicacion.trim(),
      descripcion: form.descripcion.trim(),
      responsabilidades: textareaAListaVacante(form.responsabilidades),
      requisitos: textareaAListaVacante(form.requisitos),
      beneficios: textareaAListaVacante(form.beneficios)
    });
    setForm(null);
  }

  return <div className="container page-container">
    <div className="page-header"><div><p className="eyebrow">RECLUTAMIENTO</p><h1>Administrar vacantes</h1><p>Crea oportunidades, actualiza sus detalles y controla qué ofertas se muestran en el portal público.</p></div><button className="btn btn-primary" onClick={() => { setErrorForm(""); setForm({ ...vacanteVacia }); }}>+ Nueva vacante</button></div>
    <div className="vacancy-stats"><div><span>Total</span><strong>{vacantes.length}</strong></div><div><span>Publicadas</span><strong>{vacantes.filter((v) => v.estado === "Publicada").length}</strong></div><div><span>Borradores</span><strong>{vacantes.filter((v) => v.estado === "Borrador").length}</strong></div><div><span>Cerradas</span><strong>{vacantes.filter((v) => v.estado === "Cerrada").length}</strong></div></div>
    {form && <div className="content-card vacancy-editor"><div className="vacancy-editor-heading"><div><p className="eyebrow">{form.id ? "ACTUALIZAR PUBLICACIÓN" : "NUEVA PUBLICACIÓN"}</p><h2>{form.id ? "Editar vacante" : "Crear vacante"}</h2></div><button className="btn btn-outline-secondary" type="button" onClick={() => setForm(null)}>Cerrar</button></div>
      <form onSubmit={guardar}><div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="vac-titulo">Nombre del cargo *</label><input id="vac-titulo" className="form-control" required value={form.titulo} onChange={(e) => cambiar("titulo", e.target.value)} placeholder="Ej. Analista de Personas" list="vac-cargos" /><datalist id="vac-cargos">{CARGOS.map((c) => <option key={c} value={c} />)}</datalist></div>
        <div className="col-md-6"><label className="form-label" htmlFor="vac-area">Área o familia *</label><select id="vac-area" className="form-select" required value={form.area} onChange={(e) => cambiar("area", e.target.value)}><option value="">Selecciona un área</option>{FAMILIAS_CARGO.map((f) => <option key={f}>{f}</option>)}</select></div>
        <div className="col-md-6"><label className="form-label" htmlFor="vac-ubicacion">Ubicación *</label><input id="vac-ubicacion" className="form-control" required value={form.ubicacion} onChange={(e) => cambiar("ubicacion", e.target.value)} placeholder="Ciudad o remoto" /></div>
        <div className="col-md-3"><label className="form-label" htmlFor="vac-modalidad">Modalidad</label><select id="vac-modalidad" className="form-select" value={form.modalidad} onChange={(e) => cambiar("modalidad", e.target.value)}><option>Presencial</option><option>Híbrida</option><option>Remota</option></select></div>
        <div className="col-md-3"><label className="form-label" htmlFor="vac-jornada">Jornada</label><select id="vac-jornada" className="form-select" value={form.jornada} onChange={(e) => cambiar("jornada", e.target.value)}><option>Jornada completa</option><option>Media jornada</option><option>Por proyecto</option><option>Part-time</option></select></div>
        <div className="col-md-6"><label className="form-label" htmlFor="vac-contrato">Tipo de contrato</label><input id="vac-contrato" className="form-control" value={form.tipoContrato} onChange={(e) => cambiar("tipoContrato", e.target.value)} /></div>
        <div className="col-md-3"><label className="form-label" htmlFor="vac-cupos">Cupos *</label><input id="vac-cupos" className="form-control" type="number" min="1" step="1" required value={form.cupos ?? 1} onChange={(e) => cambiar("cupos", e.target.value)} /></div>
        <div className="col-md-3"><label className="form-label" htmlFor="vac-salario">Renta / salario</label><input id="vac-salario" className="form-control" value={form.salario} onChange={(e) => cambiar("salario", e.target.value)} placeholder="A convenir" /></div>
        <div className="col-md-3"><label className="form-label" htmlFor="vac-estado">Estado</label><select id="vac-estado" className="form-select" value={form.estado} onChange={(e) => cambiar("estado", e.target.value)}><option>Borrador</option><option>Publicada</option><option>Cerrada</option></select></div>
        <div className="col-12"><label className="form-label" htmlFor="vac-descripcion">Descripción del cargo *</label><textarea id="vac-descripcion" className="form-control" rows="3" required value={form.descripcion} onChange={(e) => cambiar("descripcion", e.target.value)} /></div>
        <div className="col-md-4"><label className="form-label" htmlFor="vac-responsabilidades">Responsabilidades</label><textarea id="vac-responsabilidades" className="form-control" rows="5" value={form.responsabilidades} onChange={(e) => cambiar("responsabilidades", e.target.value)} placeholder="Una responsabilidad por línea" /></div>
        <div className="col-md-4"><label className="form-label" htmlFor="vac-requisitos">Requisitos *</label><textarea id="vac-requisitos" className="form-control" rows="5" required value={form.requisitos} onChange={(e) => cambiar("requisitos", e.target.value)} placeholder="Un requisito por línea" /></div>
        <div className="col-md-4"><label className="form-label" htmlFor="vac-beneficios">Beneficios</label><textarea id="vac-beneficios" className="form-control" rows="5" value={form.beneficios} onChange={(e) => cambiar("beneficios", e.target.value)} placeholder="Un beneficio por línea" /></div>
      </div>{errorForm && <div className="alert alert-danger mt-3 mb-0" role="alert">{errorForm}</div>}<div className="action-buttons mt-4"><button className="btn btn-primary" type="submit">Guardar vacante</button><button className="btn btn-outline-secondary" type="button" onClick={() => setForm(null)}>Cancelar</button></div></form>
    </div>}
    <div className="content-card"><div className="vacancy-filters"><input className="form-control" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por cargo, área o ubicación" /><select className="form-select" value={filtro} onChange={(e) => setFiltro(e.target.value)}><option>Todas</option><option>Publicada</option><option>Borrador</option><option>Cerrada</option></select></div>
      <div className="table-responsive"><table className="table table-hover align-middle mb-0"><thead><tr><th>Vacante</th><th>Ubicación</th><th>Modalidad</th><th>Cupos</th><th>Estado</th><th>Postulaciones</th><th>Acciones</th></tr></thead><tbody>{lista.map((v) => <tr key={v.id}><td><strong>{v.titulo}</strong><small className="d-block text-secondary">{v.area}</small></td><td>{v.ubicacion}</td><td>{v.modalidad}</td><td>{v.cupos ?? 1}</td><td><span className={`vacancy-status ${v.estado.toLowerCase()}`}>{v.estado}</span></td><td>{v.postulaciones || 0}</td><td><div className="vacancy-row-actions">{v.estado !== "Cerrada" && <button className="btn btn-sm btn-outline-secondary" onClick={() => onSave({ ...v, estado: v.estado === "Publicada" ? "Borrador" : "Publicada" })}>{v.estado === "Publicada" ? "Despublicar" : "Publicar"}</button>}<button className="btn btn-sm btn-outline-primary" onClick={() => { setErrorForm(""); editarVacante(v); }}>Editar</button><button className="btn btn-sm btn-outline-danger" onClick={() => setEliminar(v)}>Eliminar</button></div></td></tr>)}</tbody></table></div>
      {!lista.length && <div className="empty-state">No hay vacantes que coincidan con la búsqueda.</div>}
    </div>
    {eliminar && <div className="modal-confirmacion-overlay"><div className="modal-confirmacion"><h2>¿Eliminar vacante?</h2><p>Se eliminará la publicación <strong>{eliminar.titulo}</strong> del portal.</p><div className="modal-acciones"><button className="btn btn-outline-secondary" onClick={() => setEliminar(null)}>Cancelar</button><button className="btn btn-danger" onClick={() => { onDelete(eliminar.id); setEliminar(null); }}>Eliminar vacante</button></div></div></div>}
  </div>;
}
export default VacanciesPage;
