import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import logoAquaChile from "../assets/logo-aquachile.webp";
import logoAquaSelect from "../assets/logo-aquaselect-docs.png";
import { FAMILIAS_CARGO } from "../data/cargos";

const norm = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const familiasOrdenadas = [...FAMILIAS_CARGO].sort((a, b) => a.localeCompare(b, "es"));

function obtenerTipoCargo(vacante) {
  if (vacante.tipoCargo) return vacante.tipoCargo;
  const titulo = norm(vacante.titulo);
  if (/analista|especialista/.test(titulo)) return "Analista / Especialista";
  if (/supervisor|coordinador/.test(titulo)) return "Supervisor / Coordinador";
  if (/desarrollador|ingeniero/.test(titulo)) return "Desarrollador / Ingeniero";
  if (/asistente|administrativo/.test(titulo)) return "Asistente / Administrativo";
  if (/ejecutivo|comercial/.test(titulo)) return "Ejecutivo / Comercial";
  return "Otros cargos";
}

function fechaRelativa(fecha) {
  if (!fecha) return "Publicada recientemente";
  const publicada = new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(publicada.getTime())) return "Publicada recientemente";
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  publicada.setHours(0, 0, 0, 0);
  const dias = Math.floor((hoy.getTime() - publicada.getTime()) / 86400000);
  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Ayer";
  return `Hace ${dias} días`;
}

function Icono({ tipo, className = "" }) {
  const props = {
    className,
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true
  };

  switch (tipo) {
    case "search":
      return <svg {...props}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>;
    case "family":
      return <svg {...props}><path d="M4 6.5h6l1.6 1.8H20v10.2H4z" /><path d="M4 6.5V5h6l1.5 1.5" /></svg>;
    case "type":
      return <svg {...props}><path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z" /><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5" /></svg>;
    case "location":
      return <svg {...props}><path d="M20 10.2c0 5.2-8 11-8 11s-8-5.8-8-11a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.6" /></svg>;
    case "modality":
      return <svg {...props}><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></svg>;
    case "briefcase":
      return <svg {...props}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></svg>;
    case "grid":
      return <svg {...props}><rect x="3.5" y="3.5" width="6" height="6" rx="1" /><rect x="14.5" y="3.5" width="6" height="6" rx="1" /><rect x="3.5" y="14.5" width="6" height="6" rx="1" /><rect x="14.5" y="14.5" width="6" height="6" rx="1" /></svg>;
    case "list":
      return <svg {...props}><path d="M9 6h12M9 12h12M9 18h12" /><circle cx="4.5" cy="6" r=".8" /><circle cx="4.5" cy="12" r=".8" /><circle cx="4.5" cy="18" r=".8" /></svg>;
    case "chevron":
      return <svg {...props} width={16} height={16}><path d="m6 9 6 6 6-6" /></svg>;
    default:
      return null;
  }
}

function PublicVacanciesPage({ vacantes }) {
  const [busqueda, setBusqueda] = useState("");
  const [familia, setFamilia] = useState("Todas");
  const [tipoCargo, setTipoCargo] = useState("Todas");
  const [ubicacion, setUbicacion] = useState("Todas");
  const [modalidad, setModalidad] = useState("Todas");
  const [vista, setVista] = useState("grid");
  const [navbarDesplazado, setNavbarDesplazado] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const disponibles = useMemo(
    () => (Array.isArray(vacantes) ? vacantes.filter((v) => v.estado === "Publicada") : []),
    [vacantes]
  );

  const tiposDisponibles = useMemo(
    () => [...new Set(disponibles.map(obtenerTipoCargo))].sort((a, b) => a.localeCompare(b, "es")),
    [disponibles]
  );
  const ubicacionesDisponibles = useMemo(
    () => [...new Set(disponibles.map((v) => v.ubicacion).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es")),
    [disponibles]
  );
  const modalidadesDisponibles = useMemo(
    () => [...new Set(disponibles.map((v) => v.modalidad).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es")),
    [disponibles]
  );

  const lista = useMemo(() => {
    const texto = norm(busqueda).trim();
    return disponibles.filter((v) => {
      const coincideTexto = !texto || norm(`${v.titulo} ${v.area} ${v.ubicacion} ${v.modalidad} ${obtenerTipoCargo(v)} ${v.descripcion}`).includes(texto);
      return coincideTexto &&
        (familia === "Todas" || v.area === familia) &&
        (tipoCargo === "Todas" || obtenerTipoCargo(v) === tipoCargo) &&
        (ubicacion === "Todas" || v.ubicacion === ubicacion) &&
        (modalidad === "Todas" || v.modalidad === modalidad);
    });
  }, [disponibles, busqueda, familia, tipoCargo, ubicacion, modalidad]);

  const filtrosActivos = Boolean(
    busqueda.trim() || familia !== "Todas" || tipoCargo !== "Todas" || ubicacion !== "Todas" || modalidad !== "Todas"
  );

  useEffect(() => {
    document.title = "Vacantes | AquaSelect";
  }, []);

  useEffect(() => {
    const actualizarNavbar = () => setNavbarDesplazado(window.scrollY > 8);
    actualizarNavbar();
    window.addEventListener("scroll", actualizarNavbar, { passive: true });
    return () => window.removeEventListener("scroll", actualizarNavbar);
  }, []);

  function limpiar() {
    setBusqueda("");
    setFamilia("Todas");
    setTipoCargo("Todas");
    setUbicacion("Todas");
    setModalidad("Todas");
  }

  return (
    <div className="public-portal public-listing">
      <header className={`public-nav${navbarDesplazado ? " is-scrolled" : ""}`}>
        <div className="public-nav-inner">
          <Link to="/empleos" className="public-brand">
            <img className="public-company-logo" src={logoAquaChile} alt="AquaChile" />
          </Link>
          <button
            type="button"
            className="public-mobile-menu-toggle public-listing-menu-toggle"
            aria-label={menuAbierto ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            aria-expanded={menuAbierto}
            aria-controls="public-listing-navigation"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            <span /><span /><span />
          </button>
          <nav
            id="public-listing-navigation"
            className={`public-listing-nav-links${menuAbierto ? " is-open" : ""}`}
            aria-label="Navegación del portal"
          >
            <Link to="/empleos" className="public-back-button" onClick={() => setMenuAbierto(false)}>Inicio</Link>
            <Link to="/oportunidades" className="public-nav-current" aria-current="page" onClick={() => setMenuAbierto(false)}>Oportunidades</Link>
            <Link className="public-login-link" to="/login" onClick={() => setMenuAbierto(false)}>Acceso equipo</Link>
          </nav>
        </div>
      </header>

      <main className="public-listing-main" id="oportunidades">
        <div className="public-listing-heading">
          <span className="public-kicker public-kicker-blue">TRABAJA CON NOSOTROS</span>
          <h1>Oportunidades abiertas</h1>
          <p>Encuentra el desafío que mejor se conecta con tu experiencia.</p>
          <span className="public-count" aria-live="polite">
            <span className="public-count-dot" aria-hidden="true"></span>
            <strong>{lista.length} {lista.length === 1 ? "vacante" : "vacantes"}</strong>
            <span>disponibles actualmente</span>
          </span>
        </div>

        {disponibles.length > 0 && (
          <section className="public-filters-panel" aria-label="Filtros de vacantes">
            <div className="public-filters">
              <label className="public-search">
                <Icono tipo="search" />
                <span className="visually-hidden">Buscar vacantes</span>
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar cargo, área o palabra clave..."
                />
              </label>

              <label className="public-filter-select-wrap">
                <Icono tipo="family" />
                <span className="visually-hidden">Familia de cargo</span>
                <select className="public-filter-select" value={familia} onChange={(e) => setFamilia(e.target.value)}>
                  <option value="Todas">Familia de cargo: Todas</option>
                  {familiasOrdenadas.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <Icono tipo="chevron" className="public-filter-chevron" />
              </label>

              <label className="public-filter-select-wrap">
                <Icono tipo="type" />
                <span className="visually-hidden">Tipo de cargo</span>
                <select className="public-filter-select" value={tipoCargo} onChange={(e) => setTipoCargo(e.target.value)}>
                  <option value="Todas">Tipo de cargo</option>
                  {tiposDisponibles.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <Icono tipo="chevron" className="public-filter-chevron" />
              </label>

              <label className="public-filter-select-wrap">
                <Icono tipo="location" />
                <span className="visually-hidden">Ubicación</span>
                <select className="public-filter-select" value={ubicacion} onChange={(e) => setUbicacion(e.target.value)}>
                  <option value="Todas">Ubicación</option>
                  {ubicacionesDisponibles.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <Icono tipo="chevron" className="public-filter-chevron" />
              </label>

              <label className="public-filter-select-wrap">
                <Icono tipo="modality" />
                <span className="visually-hidden">Modalidad</span>
                <select className="public-filter-select" value={modalidad} onChange={(e) => setModalidad(e.target.value)}>
                  <option value="Todas">Modalidad</option>
                  {modalidadesDisponibles.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <Icono tipo="chevron" className="public-filter-chevron" />
              </label>
            </div>
          </section>
        )}

        <div className="public-listing-results-heading">
          <div>
            <h2>{filtrosActivos ? "Vacantes que coinciden con tus filtros" : "Todas las posiciones disponibles"}</h2>
            <p>Mostrando {lista.length} {lista.length === 1 ? "oportunidad" : "oportunidades"} que coinciden con tus criterios</p>
          </div>
          <div className="public-results-actions">
            <button
              type="button"
              className="public-clear-filters"
              onClick={limpiar}
              disabled={!filtrosActivos}
              aria-label="Limpiar todos los filtros de vacantes"
            >
              <span aria-hidden="true">×</span>
              Limpiar filtros
            </button>
            <div className="public-view-toggle" role="group" aria-label="Cambiar visualización de vacantes">
              <button type="button" className={vista === "grid" ? "active" : ""} aria-pressed={vista === "grid"} onClick={() => setVista("grid")}>
                <Icono tipo="grid" /> Cuadrícula
              </button>
              <button type="button" className={vista === "list" ? "active" : ""} aria-pressed={vista === "list"} onClick={() => setVista("list")}>
                <Icono tipo="list" /> Lista
              </button>
            </div>
          </div>
        </div>

        {lista.length > 0 ? (
          <div className={`public-job-grid ${vista === "list" ? "is-list" : ""}`}>
            {lista.map((vacante) => (
              <article className="public-job-card" key={vacante.id}>
                <div className="public-job-card-content">
                  <div className="public-job-top">
                    <div className="public-job-published">
                      <span>{vacante.area}</span>
                      <i aria-hidden="true"></i>
                      <small>{fechaRelativa(vacante.fechaPublicacion)}</small>
                    </div>
                    <span className={`public-job-mode ${norm(vacante.modalidad)}`}>{vacante.modalidad}</span>
                  </div>
                  <h3>{vacante.titulo}</h3>
                  <span className="public-job-type"><Icono tipo="type" />{obtenerTipoCargo(vacante)}</span>
                  <p>{vacante.descripcion}</p>
                  <div className="public-job-divider"></div>
                  <div className="public-job-meta">
                    <span><Icono tipo="location" />{vacante.ubicacion}</span>
                    <span><Icono tipo="briefcase" />{vacante.jornada || "Jornada completa"}</span>
                  </div>
                </div>
                <Link
                  className="btn public-apply-button"
                  to={`/postular/${vacante.id}`}
                  aria-label={`Ver detalle y postular a ${vacante.titulo}`}
                >
                  Ver detalle y postular <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        ) : disponibles.length > 0 ? (
          <div className="public-empty">
            <h3>No encontramos vacantes con esos filtros</h3>
            <p>Prueba con otra combinación o restablece los filtros para revisar todas las oportunidades.</p>
            <button type="button" className="btn btn-outline-primary mt-3" onClick={limpiar}>Limpiar filtros</button>
          </div>
        ) : (
          <div className="public-empty">
            <h3>Estamos preparando nuevas oportunidades</h3>
            <p>En este momento no tenemos vacantes publicadas. Vuelve pronto para conocer nuevas búsquedas.</p>
          </div>
        )}
      </main>
      <footer className="public-footer">
        <div className="public-footer-brand"><img src={logoAquaSelect} alt="" /><strong>AquaSelect</strong></div>
        <span>Tu información se utiliza solo para fines de selección.</span>
        <Link to="/login">Acceso interno</Link>
      </footer>
    </div>
  );
}

export default PublicVacanciesPage;
