import { createPortal } from "react-dom";
import "./VacancyDrawer.css";
import ListPagination, { usePagination } from "../components/ListPagination";
import { useEffect, useMemo, useState } from "react";
import { CARGOS, FAMILIAS_CARGO } from "../data/cargos";
import { listaVacanteATextarea, textareaAListaVacante } from "../utils/vacancies";

function VacancyIcon({name}) {
  const paths = {layers:"M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5", globe:"M3 12h18M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3c-5 5-5 13 0 18 5-5 5-13 0-18", clock:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2", lock:"M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4", more:"M12 5h.01M12 12h.01M12 19h.01", eyeoff:"M3 3l18 18M10 10a3 3 0 0 0 4 4M6 6C3 8 2 12 2 12s4 7 10 7c2 0 4-1 5-2M10 5c7-1 12 7 12 7s-1 2-3 4", edit:"m4 20 4-1L20 7l-4-4L4 15v5ZM14 5l4 4", trash:"M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"};
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === "more" ? 3 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}

const vacanteVacia = {
  titulo: "", area: "", ubicacion: "", modalidad: "Presencial", jornada: "Jornada completa",
  tipoContrato: "Indefinido", salario: "", cupos: 1, descripcion: "", responsabilidades: "", requisitos: "", beneficios: "", estado: "Borrador"
};

function VacanciesPage({ vacantes, onSave, onDelete }) {
  const [form, setForm] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("Todas");
  const [area, setArea] = useState("Todas");
  const [modalidad, setModalidad] = useState("Todas");
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    if (!menu) return;
    const cerrar = () => setMenu(null);
    const teclado = (e) => { if (e.key === "Escape") cerrar(); };
    window.addEventListener("resize", cerrar);
    window.addEventListener("scroll", cerrar, true);
    document.addEventListener("click", cerrar);
    document.addEventListener("keydown", teclado);
    return () => { window.removeEventListener("resize", cerrar); window.removeEventListener("scroll", cerrar, true); document.removeEventListener("click", cerrar); document.removeEventListener("keydown", teclado); };
  }, [menu]);
  const [eliminar, setEliminar] = useState(null);
  const [errorForm, setErrorForm] = useState("");
  const lista = useMemo(() => vacantes.filter((v) => {
    const texto = `${v.titulo} ${v.area} ${v.ubicacion}`.toLowerCase();
    return texto.includes(busqueda.toLowerCase()) && (filtro === "Todas" || v.estado === filtro) && (area === "Todas" || v.area === area) && (modalidad === "Todas" || v.modalidad === modalidad);
  }).sort((a, b) => (b.fechaPublicacion || "").localeCompare(a.fechaPublicacion || "")), [vacantes, busqueda, filtro, area, modalidad]);

  const pagination = usePagination(lista, 10);
  const { visibles, setPagina } = pagination;

  const hoy = new Intl.DateTimeFormat("sv-SE", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const fechaPublicacion = form?.id ? (form.fechaPublicacion || "") : hoy;

  function cambiar(campo, valor) { setForm((actual) => ({ ...actual, [campo]: valor })); }

  function editarVacante(vacante) {
     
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
    setErrorForm("");
    onSave({
      ...form,
      cupos: Number(form.cupos || 1),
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

  return <div className="dashboard-content requests-redesign vacancies-redesign">
    <div className="page-header"><div><p className="eyebrow">RECLUTAMIENTO</p><h1>Administrar vacantes</h1><p>Crea oportunidades, actualiza sus detalles y controla qué ofertas se muestran en el portal público.</p></div><button className="btn btn-primary btn-accion-header" onClick={() => { setErrorForm(""); setForm({ ...vacanteVacia }); }}>+ Nueva vacante</button></div>
    <div className="dashboard-stats">
      {[
        ["Total vacantes", vacantes.length, "blue", "layers", "Registradas en sistema", "Base activa de ofertas"],
        ["Publicadas", vacantes.filter(v => v.estado === "Publicada").length, "green", "globe", "En portal público", "Visibles para postulantes"],
        ["Borradores", vacantes.filter(v => v.estado === "Borrador").length, "amber", "clock", "Pendiente publicar", "En revisión o edición"],
        ["Cerradas", vacantes.filter(v => v.estado === "Cerrada").length, "neutral", "lock", "Proceso concluido", "Ofertas archivadas"]
      ].map(([label, value, tone, icon, tag, foot]) => <div key={label} className={`dashboard-stat-card tone-${tone}`}><div className="dashboard-stat-top"><span className="dashboard-stat-label">{label}</span><span className="dashboard-stat-icon"><VacancyIcon name={icon}/></span></div><div className="dashboard-stat-value-row"><strong>{value}</strong><span className="dashboard-stat-tag">{tag}</span></div><div className="dashboard-stat-foot"><span>{foot}</span></div></div>)}
    </div>
    {form && createPortal(<div className="vacancy-drawer-overlay" role="dialog" aria-modal="true" aria-labelledby="vacancy-drawer-title">
      <div className="vacancy-drawer-backdrop" onClick={() => setForm(null)} />
      <section className="vacancy-drawer-panel">
        <header className="vacancy-drawer-header"><div><p>Reclutamiento · Portal público</p><h2 id="vacancy-drawer-title">{form.id ? "Editar vacante" : "Nueva vacante"}</h2></div><button className="vacancy-drawer-close" type="button" aria-label="Cerrar panel" onClick={() => setForm(null)}>×</button></header>
        <form onSubmit={guardar} className="vacancy-drawer-form"><div className="vacancy-drawer-scroll"><div className="vacancy-drawer-grid">
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-titulo">Nombre del Cargo <span className="vacancy-required">*</span></label><input id="vac-titulo" className="form-control" required value={form.titulo} onChange={(e) => cambiar("titulo", e.target.value)} placeholder="Ej. Analista de Personas" list="vac-cargos" /><datalist id="vac-cargos">{CARGOS.map((c) => <option key={c} value={c} />)}</datalist></div>
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-area">Área o familia <span className="vacancy-required">*</span></label><select id="vac-area" className="form-select" required value={form.area} onChange={(e) => cambiar("area", e.target.value)}><option value="">Selecciona un área</option>{FAMILIAS_CARGO.map((f) => <option key={f}>{f}</option>)}</select></div>
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-modalidad">Modalidad</label><select id="vac-modalidad" className="form-select" value={form.modalidad} onChange={(e) => cambiar("modalidad", e.target.value)}><option>Presencial</option><option>Híbrida</option><option>Remota</option></select></div>
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-ubicacion">Ubicación <span className="vacancy-required">*</span></label><input id="vac-ubicacion" className="form-control" required value={form.ubicacion} onChange={(e) => cambiar("ubicacion", e.target.value)} placeholder="Ciudad o remoto" /></div>
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-jornada">Jornada</label><select id="vac-jornada" className="form-select" value={form.jornada} onChange={(e) => cambiar("jornada", e.target.value)}><option>Jornada completa</option><option>Media jornada</option><option>Por proyecto</option><option>Part-time</option></select></div>
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-contrato">Tipo de contrato</label><input id="vac-contrato" className="form-control" value={form.tipoContrato} onChange={(e) => cambiar("tipoContrato", e.target.value)} /></div>
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-salario">Renta / salario</label><input id="vac-salario" className="form-control" value={form.salario} onChange={(e) => cambiar("salario", e.target.value)} placeholder="A convenir" /></div>
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-cupos">Cupos disponibles <span className="vacancy-required">*</span></label><input id="vac-cupos" type="number" min="1" max="10000" step="1" required className="form-control" value={form.cupos ?? 1} onChange={(e) => cambiar("cupos", e.target.value)} /></div>
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-estado">Estado</label><select id="vac-estado" className="form-select" value={form.estado} onChange={(e) => cambiar("estado", e.target.value)}><option>Borrador</option><option>Publicada</option><option>Cerrada</option></select></div>
        <div className="vacancy-drawer-field"><label className="form-label" htmlFor="vac-fecha-publicacion">Fecha de publicación</label><div className="vacancy-date-locked"><input id="vac-fecha-publicacion" className="form-control" type="text" readOnly value={fechaPublicacion ? fechaPublicacion.split("-").reverse().join("/") : "Sin fecha"} /><span aria-hidden="true"><VacancyIcon name="lock" /></span></div></div>
        <div className="vacancy-drawer-field full"><label className="form-label" htmlFor="vac-descripcion">Descripción del cargo <span className="vacancy-required">*</span></label><textarea id="vac-descripcion" className="form-control" rows="3" required value={form.descripcion} onChange={(e) => cambiar("descripcion", e.target.value)} /></div>
        <div className="vacancy-drawer-field full"><label className="form-label" htmlFor="vac-responsabilidades">Responsabilidades</label><textarea id="vac-responsabilidades" className="form-control" rows="3" value={form.responsabilidades} onChange={(e) => cambiar("responsabilidades", e.target.value)} placeholder="Una responsabilidad por línea" /></div>
        <div className="vacancy-drawer-field full"><label className="form-label" htmlFor="vac-requisitos">Requisitos <span className="vacancy-required">*</span></label><textarea id="vac-requisitos" className="form-control" rows="3" required value={form.requisitos} onChange={(e) => cambiar("requisitos", e.target.value)} placeholder="Un requisito por línea" /></div>
        <div className="vacancy-drawer-field full"><label className="form-label" htmlFor="vac-beneficios">Beneficios</label><textarea id="vac-beneficios" className="form-control" rows="3" value={form.beneficios} onChange={(e) => cambiar("beneficios", e.target.value)} placeholder="Un beneficio por línea" /></div>
        </div>{errorForm && <div className="alert alert-danger mt-3 mb-0" role="alert">{errorForm}</div>}</div>
        <footer className="vacancy-drawer-footer"><button className="btn btn-outline-secondary" type="button" onClick={() => setForm(null)}>Cancelar</button><button className="btn btn-primary" type="submit"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>{form.id ? "Guardar vacante" : "Crear vacante"}</button></footer></form>
      </section></div>, document.body)}
    <div className="content-card"><div className="vacancy-filters">
      <div><label className="form-label" htmlFor="f-busqueda">Búsqueda (cargo, área o ciudad)</label><input id="f-busqueda" className="form-control" value={busqueda} onChange={e => { setPagina(1); setBusqueda(e.target.value); }} placeholder="Escribe para buscar..." /></div>
      <div><label className="form-label" htmlFor="vac-filtro-estado">Estado de la vacante</label><select id="vac-filtro-estado" className="form-select" value={filtro} onChange={e => { setPagina(1); setFiltro(e.target.value); }}><option>Todas</option><option>Publicada</option><option>Borrador</option><option>Cerrada</option></select></div>
      <div><label className="form-label" htmlFor="vac-filtro-area">Área funcional</label><select id="vac-filtro-area" className="form-select" value={area} onChange={e => { setPagina(1); setArea(e.target.value); }}><option>Todas</option>{[...new Set(vacantes.map(v => v.area).filter(Boolean))].map(a => <option key={a}>{a}</option>)}</select></div>
      <div><label className="form-label" htmlFor="vac-filtro-modalidad">Modalidad</label><select id="vac-filtro-modalidad" className="form-select" value={modalidad} onChange={e => { setPagina(1); setModalidad(e.target.value); }}><option>Todas</option>{[...new Set(vacantes.map(v => v.modalidad).filter(Boolean))].map(m => <option key={m}>{m}</option>)}</select></div>
      <div className="filtro-limpiar"><button type="button" className="btn btn-outline-secondary" onClick={() => {setPagina(1); setBusqueda(""); setFiltro("Todas"); setArea("Todas"); setModalidad("Todas");}}>Limpiar</button></div>
    </div>
      <div className="table-responsive" onScroll={() => { if (menu) setMenu(null); }}><table className="table table-hover align-middle mb-0"><thead><tr><th>Vacante</th><th>Ubicación</th><th>Modalidad</th><th>Estado</th><th className="text-nowrap" aria-sort="descending">Fecha de publicación</th><th>Cupos</th><th>Postulaciones</th><th>Acciones</th></tr></thead><tbody>{visibles.map((v) => <tr key={v.id}><td><strong>{v.titulo}</strong><small className="d-block text-secondary">{v.area}</small></td><td>{v.ubicacion}</td><td>{v.modalidad}</td><td><span className={`vacancy-status ${v.estado.toLowerCase()}`}>{v.estado}</span></td><td className="text-nowrap">{v.fechaPublicacion ? v.fechaPublicacion.split("-").reverse().join("/") : "Sin fecha"}</td><td>{v.cupos ?? 1}</td><td>{v.postulaciones || 0}</td><td><button type="button" className="btn btn-outline-secondary menu-acciones-boton" aria-label={`Acciones de ${v.titulo}`} aria-expanded={menu?.v.id === v.id} onClick={e => {e.stopPropagation(); const r=e.currentTarget.getBoundingClientRect(); setMenu(menu?.v.id === v.id ? null : {v, left:Math.max(8, Math.min(r.right-260, window.innerWidth-268)), top:r.bottom+160 > window.innerHeight ? Math.max(8,r.top-160) : r.bottom+5});}}><VacancyIcon name="more"/></button></td></tr>)}</tbody></table></div>
      {menu && <div className="menu-acciones-lista vacancy-menu" style={{left:menu.left,top:menu.top}} onClick={e => e.stopPropagation()}>
        {menu.v.estado !== "Cerrada" && <button type="button" className={`menu-acciones-item ${menu.v.estado === "Publicada" ? "vacancy-unpublish" : ""}`} onClick={() => {onSave({...menu.v, estado:menu.v.estado === "Publicada" ? "Borrador" : "Publicada"});setMenu(null);}}><VacancyIcon name={menu.v.estado === "Publicada" ? "eyeoff" : "globe"}/>{menu.v.estado === "Publicada" ? "Despublicar (pasar a borrador)" : "Publicar"}</button>}
        <button type="button" className="menu-acciones-item" onClick={() => {setErrorForm("");editarVacante(menu.v);setMenu(null);}}><VacancyIcon name="edit"/>Editar vacante</button>
        <button type="button" className="menu-acciones-item peligro" onClick={() => {setEliminar(menu.v);setMenu(null);}}><VacancyIcon name="trash"/>Eliminar vacante</button>
      </div>}
      {!lista.length && <div className="empty-state">No hay vacantes que coincidan con la búsqueda.</div>}
        <ListPagination nombre="vacantes" pagination={pagination} />
    </div>
    {eliminar && createPortal(<div className="modal-confirmacion-overlay" role="dialog" aria-modal="true" aria-labelledby="vac-delete-title" aria-describedby="vac-delete-message">
      <div className="modal-confirmacion">
        <div className="vac-delete-heading"><span className="vac-delete-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/></svg></span><div className="vac-delete-copy"><h2 id="vac-delete-title">¿Eliminar vacante?</h2><p id="vac-delete-message">Se eliminará la publicación <strong>{eliminar.titulo}</strong> del portal.</p></div></div>
        <div className="modal-acciones"><button className="btn btn-outline-secondary" onClick={() => setEliminar(null)}>Cancelar</button><button className="btn btn-danger" onClick={() => { onDelete(eliminar.id); setEliminar(null); }}>Eliminar vacante</button></div>
      </div></div>, document.body)}
  </div>;
}
export default VacanciesPage;
