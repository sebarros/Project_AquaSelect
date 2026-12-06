import { useEffect, useState } from "react";
import DashboardStats from "../components/DashboardStats";
import StatusBadge from "../components/StatusBadge";

function IndicatorsPage({ data, solicitudes }) {
  const [historial, setHistorial] = useState("all");
  const [cargo, setCargo] = useState("");
  const cargos = [...new Set(solicitudes.map(s => s.cargo).filter(Boolean))].sort((a,b) => a.localeCompare(b, "es"));
  const hoy = new Date();
  const fechaLocal = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const desde = new Date(hoy);
  if (historial !== "all") desde.setDate(desde.getDate() - Number(historial) + 1);
  const base = solicitudes.filter(s => (!cargo || s.cargo === cargo) && (historial === "all" || (s.fecha && s.fecha.slice(0,10) >= fechaLocal(desde) && s.fecha.slice(0,10) <= fechaLocal(hoy))));
  const filtrado = historial !== "all" || Boolean(cargo);
  const resumen = filtrado ? {
    candidatos: new Set(base.map(s => s.candidatoId ?? s.candidato).filter(v => v != null && v !== "")).size,
    pendientes: base.filter(s => s.estado === "Pendiente").length,
    proceso: base.filter(s => s.estado === "En proceso").length,
    finalizadas: base.filter(s => s.estado === "Finalizada").length
  } : data;
  const porcentajes = [
    { nombre: "Pendiente", cantidad: resumen.pendientes, color: "#f59e0b" },
    { nombre: "En proceso", cantidad: resumen.proceso, color: "#087fc2" },
    { nombre: "Finalizada", cantidad: resumen.finalizadas, color: "#10b981" }
  ];
  const total = base.length || 1;
  const [estado, setEstado] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const lista = base.filter(s => (estado === "Todas" || s.estado === estado) && `${s.candidato} ${s.cargo}`.toLocaleLowerCase().includes(busqueda.trim().toLocaleLowerCase()));
  const porPagina = 6;
  const totalPaginas = Math.max(1, Math.ceil(lista.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * porPagina;
  useEffect(() => { setPagina(p => Math.min(p, totalPaginas)); }, [totalPaginas]);
  const paginas = totalPaginas <= 5 ? Array.from({length: totalPaginas}, (_, i) => i + 1) : [...new Set([1, ...(paginaActual <= 3 ? [2,3] : paginaActual >= totalPaginas - 2 ? [totalPaginas - 2,totalPaginas - 1] : [paginaActual - 1,paginaActual,paginaActual + 1]), totalPaginas])];
  const cambiarEstado = valor => { setEstado(valor); setPagina(1); };
  let acumulado = 0;
  const segmentos = porcentajes.map(item => { const desde = acumulado; acumulado += item.cantidad / total * 100; return `${item.color} ${desde}% ${acumulado}%`; });
  return (
    <div className="dashboard-content indicators-redesign">
      <div className="page-header">
        <div>
          <p className="eyebrow">SEGUIMIENTO GENERAL</p>
          <h1>Indicadores</h1>
          <p>Resumen del estado del proceso de evaluaciones psicolaborales.</p>
        </div>
        <div className="indicators-scope-filters">
          <label>Historial<select value={historial} onChange={e => {setHistorial(e.target.value);setPagina(1);}}><option value="all">Todo el historial</option><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option><option value="90">Últimos 90 días</option></select></label>
          <label>Cargos<select value={cargo} onChange={e => {setCargo(e.target.value);setPagina(1);}}><option value="">Todos los cargos</option>{cargos.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
        </div>
      </div>
      <DashboardStats data={resumen} />
      <div className="indicators-grid">
        <section className="dashboard-recent-card indicators-distribution">
          <div className="indicators-panel-heading"><div className="dashboard-recent-title"><p className="dashboard-section-kicker">ESTADOS</p><h2>Distribución</h2></div></div>
          <p className="indicators-hint">Selecciona un estado para filtrar la tabla.</p>
          <div className="indicators-donut" style={{background: base.length ? `conic-gradient(${segmentos.join(",")}, #edf1f5 ${acumulado}% 100%)` : "#edf1f5"}} role="img" aria-label={porcentajes.map(i => `${i.nombre}: ${i.cantidad}`).join(", ")}><div><strong>{base.length}</strong><span>SOLICITUDES</span></div></div>
          {porcentajes.map(item => <button type="button" className="indicators-progress" key={item.nombre} aria-pressed={estado === item.nombre} onClick={() => cambiarEstado(item.nombre)}><span className="indicators-progress-label"><i style={{background:item.color}}/><b>{item.nombre}</b><strong>{item.cantidad}</strong><small>{(item.cantidad / total * 100).toFixed(1)}%</small></span><span className="indicators-track"><span style={{width:`${item.cantidad / total * 100}%`,background:item.color}}/></span></button>)}
        </section>
        <section className="dashboard-recent-card indicators-recent">
          <div className="indicators-table-heading"><div className="indicators-panel-heading"><div className="dashboard-recent-title"><p className="dashboard-section-kicker">TRAZABILIDAD</p><h2>Últimas solicitudes</h2></div><input className="indicators-search" aria-label="Buscar candidato o cargo" placeholder="Buscar candidato o cargo..." value={busqueda} onChange={e => {setBusqueda(e.target.value);setPagina(1);}}/></div>
          <div className="indicators-filters" role="group" aria-label="Filtrar solicitudes por estado">{[{nombre:"Todas",cantidad:base.length},...porcentajes].map(i => <button type="button" key={i.nombre} aria-pressed={estado === i.nombre} onClick={() => cambiarEstado(i.nombre)}>{i.nombre} ({i.cantidad})</button>)}</div></div>
          <div className="dashboard-table-wrap"><table className="dashboard-requests-table"><thead><tr><th>Candidato</th><th>Responsable</th><th>Estado</th></tr></thead><tbody>{lista.slice(inicio,inicio + porPagina).map(s => <tr key={s.id}><td data-label="Candidato"><div className="dashboard-person-cell"><span><strong>{s.candidato}</strong><small>{s.cargo}</small></span></div></td><td data-label="Responsable">{s.responsable}</td><td data-label="Estado"><StatusBadge estado={s.estado}/></td></tr>)}</tbody></table>{!lista.length && <div className="dashboard-empty-state">No se encontraron solicitudes.</div>}</div>
          <div className="indicators-footer"><span aria-live="polite">Mostrando {lista.length ? inicio + 1 : 0}–{Math.min(inicio + porPagina, lista.length)} de {lista.length} solicitudes</span>
          <nav className="requests-pagination" aria-label="Paginación de solicitudes">
            <button type="button" aria-label="Primera página" disabled={paginaActual === 1} onClick={() => setPagina(1)}>|‹</button>
            <button type="button" aria-label="Página anterior" disabled={paginaActual === 1} onClick={() => setPagina(paginaActual - 1)}>‹</button>
            <div className="requests-page-numbers">
              {paginas.map((numero, i) => (
                <span className="requests-page-item" key={numero}>
                  {i > 0 && numero - paginas[i - 1] > 1 && <span className="requests-page-gap" aria-hidden="true">…</span>}
                  <button type="button" aria-label={`Página ${numero}`} aria-current={numero === paginaActual ? "page" : undefined} disabled={!lista.length} onClick={() => setPagina(numero)}>{numero}</button>
                </span>
              ))}
            </div>
            <button type="button" aria-label="Página siguiente" disabled={paginaActual === totalPaginas} onClick={() => setPagina(paginaActual + 1)}>›</button>
            <button type="button" aria-label="Última página" disabled={paginaActual === totalPaginas} onClick={() => setPagina(totalPaginas)}>›|</button>
          </nav>
          </div>
        </section>
      </div>
    </div>
  );
}
export default IndicatorsPage;
