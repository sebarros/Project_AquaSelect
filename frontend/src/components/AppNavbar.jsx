import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logoAquaSelect from "../assets/logo-aquaselect-docs.png";
import logoAquaChile from "../assets/logo-aquachile.webp";

function IconoPanel({ nombre, size = 20 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  };

  const iconos = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9.5V21h14V9.5" /><path d="M9 21v-7h6v7" /></>,
    requests: <><path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M9 12h6M9 16h6" /></>,
    candidates: <><circle cx="9" cy="8" r="3" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0" /><circle cx="17" cy="9" r="2.2" /><path d="M16 14.5a4.5 4.5 0 0 1 4.5 4.5" /></>,
    vacancies: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    indicators: <><path d="M4 20V11M10 20V5M16 20v-8M22 20H2" /><rect x="2.5" y="10" width="3" height="10" rx="1" /><rect x="8.5" y="4" width="3" height="16" rx="1" /><rect x="14.5" y="11" width="3" height="9" rx="1" /></>,
    completed: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 6-7"/></>,
    assigned: <><circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M19 8v6M16 11h6"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    chevron: <path d="m9 18 6-6-6-6" />
  };

  return <svg {...props}>{iconos[nombre] || null}</svg>;
}

function NotificationMenu({ usuario, solicitudes = [], vacantes = [], esEvaluador }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  const jefatura = usuario.rol === "JEFATURA";
  const pendientes = solicitudes.filter(s => s.estado === "Pendiente" && (!esEvaluador || s.responsable === usuario.nombre)).sort((a,b) => Number(b.id) - Number(a.id));
  const items = (jefatura || esEvaluador ? pendientes : solicitudes.filter(s => ["Pendiente", "En proceso", "Finalizada"].includes(s.estado)))
    .map(s => {
      const finalizada = !jefatura && !esEvaluador && s.estado === "Finalizada";
      const proceso = !jefatura && !esEvaluador && s.estado === "En proceso";
      return { id: `${s.id}:${s.estado}`, fecha: finalizada ? s.fechaEvaluacion || s.fecha : s.fecha,
        titulo: finalizada ? "Evaluación psicolaboral completada" : proceso ? "Nuevo candidato en proceso" : esEvaluador ? "Nueva solicitud asignada" : "Solicitud pendiente",
        mensaje: finalizada ? `${s.responsable || "El evaluador"} finalizó el informe psicolaboral del candidato ${s.candidato} para el cargo «${s.cargo}».` : proceso ? `${s.responsable || "El evaluador"} cambió la solicitud del candidato ${s.candidato} para el cargo «${s.cargo}» al estado «En proceso».` : esEvaluador ? `Se te asignó una solicitud de evaluación de ${s.candidato} para «${s.cargo}».` : `${s.candidato} · ${s.cargo}`,
        icono: finalizada ? "completed" : "assigned", tono: finalizada ? "green" : "blue", orden: Number(s.id) };
    }).sort((a,b) => jefatura ? b.orden-a.orden : String(b.fecha || "").localeCompare(String(a.fecha || "")) || b.orden-a.orden);
  if (usuario.rol === "Analista de Reclutamiento") {
    let creadas = {};
    try { creadas = JSON.parse(localStorage.getItem(`aquaselect.vacancyCreated.${usuario.id ?? usuario.correo ?? usuario.nombre}.${usuario.rol}`) || "{}"); } catch {}
    Object.values(creadas || {}).forEach(v => items.push({
      id: `vacante:${v.id}:creada`, titulo: "Vacante creada",
      mensaje: `La vacante «${v.titulo}» se creó correctamente.`,
      fecha: v.fecha, icono: "vacancies", tono: "amber", orden: Number(v.id)
    }));
    vacantes.filter(v => v.estado === "Borrador" && v.id != null).forEach(v => items.push({
      id: `vacante:${v.id}:borrador`, titulo: "Vacante en borrador",
      mensaje: `La vacante «${v.titulo}» está en estado Borrador, pendiente de publicación.`,
      fecha: creadas?.[v.id]?.fecha || v.fechaPublicacion || "", icono: "vacancies", tono: "amber", orden: Number(v.id)
    }));
    items.sort((a,b) => String(b.fecha || "").localeCompare(String(a.fecha || "")) || b.orden-a.orden);
  }
  const storageKey = `aquaselect.notifications.${usuario.id ?? usuario.correo ?? usuario.nombre}.${usuario.rol}`;
  const [registro, setRegistro] = useState(() => { try { return JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { return {}; } });
  const [soloNuevas, setSoloNuevas] = useState(false);
  function actualizar(ids, estado) {
    setRegistro(prev => { const next = {...prev}; ids.forEach(id => { next[id] = estado; }); return next; });
  }
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(registro)); } catch {} }, [storageKey, registro]);
  const visibles = jefatura ? items : items.filter(i => registro[i.id] !== "deleted");
  const nuevas = visibles.filter(i => registro[i.id] !== "read");
  const lista = !jefatura && soloNuevas ? nuevas : visibles;
  const cantidad = jefatura ? pendientes.length : nuevas.length;
  useEffect(() => { setAbierto(false); }, [pathname]);
  useEffect(() => {
    if (!abierto) return;
    const outside = e => { if (!ref.current?.contains(e.target)) setAbierto(false); };
    const escape = e => { if (e.key === "Escape") { setAbierto(false); ref.current?.querySelector("button")?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [abierto]);
  return <div className="navbar-notifications" ref={ref}>
    <button type="button" className="navbar-notification-button" aria-label={`Notificaciones: ${cantidad} ${jefatura ? "pendientes" : "nuevas"}`} aria-expanded={abierto} onClick={() => setAbierto(v => !v)} title="Notificaciones">
      <IconoPanel nombre="bell" size={20} />
      {cantidad > 0 && <span className="navbar-notification-count" aria-hidden="true">{cantidad > 99 ? "99+" : cantidad}</span>}
    </button>
    {abierto && <section className="navbar-notification-panel" aria-label="Notificaciones">
      <div className="navbar-notification-heading"><strong>Notificaciones</strong><small className="notification-pill">{cantidad} {jefatura ? "pendientes" : "nuevas"}</small>{!jefatura && <button type="button" className="notification-action" disabled={!nuevas.length} onClick={() => actualizar(nuevas.map(i => i.id), "read")}>Marcar todas como leídas</button>}</div>
      {!jefatura && <div className="notification-tabs"><button type="button" aria-pressed={!soloNuevas} onClick={() => setSoloNuevas(false)}>Todas</button><button type="button" aria-pressed={soloNuevas} onClick={() => setSoloNuevas(true)}>No leídas</button></div>}
      <div className="navbar-notification-list">
        {lista.length ? lista.map(i => { const nueva = jefatura || registro[i.id] !== "read"; return <div className={`navbar-notification-item${nueva ? " is-unread" : ""}`} key={i.id}>
          <span className={`notification-icon ${i.tono}`}><IconoPanel nombre={i.icono} size={20}/></span>
          <div className="notification-copy"><strong>{i.titulo}</strong><span>{i.mensaje}</span><div className="notification-meta"><small>{i.fecha?.length > 10 && i.id.startsWith("vacante:") ? new Date(i.fecha).toLocaleString("es-CL", { timeZone: "America/Santiago", dateStyle: "short", timeStyle: "short" }) : i.fecha}</small>{!jefatura && <span className="notification-controls">{nueva && <button type="button" onClick={() => actualizar([i.id], "read")}>Leída</button>}<button type="button" onClick={() => actualizar([i.id], "deleted")}>Eliminar</button></span>}</div></div>
          {nueva && <span className="navbar-notification-dot"/>}
        </div>; }) : <p className="navbar-notification-empty">{jefatura ? "No tienes solicitudes pendientes." : "No hay notificaciones para mostrar."}</p>}
      </div>
      {!jefatura && <div className="notification-footer"><button type="button" className="notification-action" disabled={!visibles.some(i => registro[i.id] === "read")} onClick={() => actualizar(visibles.filter(i => registro[i.id] === "read").map(i => i.id), "deleted")}>Limpiar leídas</button></div>}
    </section>}
  </div>;
}

function DashboardNavbar({ usuario, onLogout, esAnalista, esEvaluador, solicitudes, vacantes }) {
  const { pathname } = useLocation();
  const enEvaluacion = esEvaluador && /^\/solicitudes\/[^/]+\/evaluacion\/?$/.test(pathname);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const enlaces = usuario.rol === "JEFATURA" ? [["indicadores","Indicadores","indicators"],["solicitudes","Solicitudes","requests"],["candidatos","Candidatos","candidates"],["vacantes","Vacantes","vacancies"],["informes","Informes","requests"]].map(([path,label,icono]) => ({to:`/jefatura/${path}`,label,icono})) : [
    { to: "/", label: "Inicio", icono: "home", end: true },
    ...(esAnalista
      ? [
          { to: "/solicitudes", label: "Solicitudes", icono: "requests" },
          { to: "/candidatos", label: "Candidatos", icono: "candidates" },
          { to: "/vacantes", label: "Vacantes", icono: "vacancies" }
        ]
      : esEvaluador
        ? [{ to: "/mis-solicitudes", label: "Solicitudes", icono: "requests" }]
        : []),
    { to: "/indicadores", label: "Indicadores", icono: "indicators" }
  ];
  const iniciales = usuario.nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

  function cerrarMenu() {
    setMenuMovilAbierto(false);
  }

  return (
    <>
      {menuMovilAbierto && (
        <button
          type="button"
          className="dashboard-sidebar-overlay"
          aria-label="Cerrar menú de navegación"
          onClick={cerrarMenu}
        />
      )}

      <aside className={`dashboard-sidebar ${menuMovilAbierto ? "is-open" : ""}`} aria-label="Navegación principal">
        <div className="dashboard-sidebar-brand">
          <img className="dashboard-company-logo" src={logoAquaChile} alt="AquaChile" />
        </div>

        <nav className="dashboard-side-nav">
          {enlaces.map((enlace) => (
            <NavLink
              key={enlace.to}
              to={enlace.to}
              end={enlace.end}
              onClick={cerrarMenu}
              className={({ isActive }) => `dashboard-side-link${isActive || (enEvaluacion && enlace.to === "/mis-solicitudes") ? " active" : ""}`}
            >
              <IconoPanel nombre={enlace.icono} />
              <span>{enlace.label}</span>
              <span className="dashboard-side-active-dot" />
            </NavLink>
          ))}
        </nav>

        <div className="dashboard-sidebar-user">
          <span className="dashboard-user-avatar">{iniciales}</span>
          <span className="dashboard-user-copy">
            <strong>{usuario.nombre}</strong>
            <small>{usuario.rol}</small>
          </span>
          <button
            type="button"
            className="dashboard-user-logout"
            onClick={onLogout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <IconoPanel nombre="logout" size={17} />
          </button>
        </div>
      </aside>

      <header className="dashboard-topbar">
        <div className="dashboard-breadcrumb">
          <button
            type="button"
            className="dashboard-mobile-menu-button"
            onClick={() => setMenuMovilAbierto((abierto) => !abierto)}
            aria-label={menuMovilAbierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuMovilAbierto}
          >
            <IconoPanel nombre={menuMovilAbierto ? "close" : "menu"} size={22} />
          </button>
          <span className="dashboard-breadcrumb-home">AquaSelect</span>
          <IconoPanel nombre="chevron" size={15} />
          <strong>{(enEvaluacion ? "Solicitudes" : enlaces.find(e => e.to === pathname)?.label) || ((pathname === "/solicitudes" || pathname === "/mis-solicitudes") ? "Solicitudes" : pathname === "/indicadores" ? "Indicadores" : pathname === "/candidatos" ? "Candidatos" : pathname === "/vacantes" ? "Vacantes" : "Panel principal")}</strong>
        </div>
        <div className="dashboard-topbar-actions">
          <NotificationMenu usuario={usuario} solicitudes={solicitudes} vacantes={vacantes} esEvaluador={esEvaluador} />
        <button type="button" className="dashboard-logout-button" onClick={onLogout}>
          <IconoPanel nombre="logout" size={17} />
          <span>Cerrar sesión</span>
        </button>
        </div>
      </header>
    </>
  );
}

function AppNavbar({ usuario, onLogout, solicitudes, vacantes }) {
  const { pathname } = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  const esAnalista = usuario.rol === "Analista de Reclutamiento";
  const esEvaluador = usuario.rol === "Profesional Evaluador";

  const clase = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

  const enMisSolicitudes = esEvaluador && pathname.startsWith("/solicitudes/");

  if ((esEvaluador && /^\/solicitudes\/[^/]+\/evaluacion\/?$/.test(pathname)) || pathname.startsWith("/jefatura/") || pathname === "/" || pathname === "/solicitudes" || pathname === "/mis-solicitudes" || pathname === "/indicadores" || pathname === "/candidatos" || pathname === "/vacantes") {
    return (
      <DashboardNavbar
        usuario={usuario}
        onLogout={onLogout}
        esAnalista={esAnalista}
        esEvaluador={esEvaluador}
        solicitudes={solicitudes}
        vacantes={vacantes}
      />
    );
  }

  return (
    <nav className="navbar navbar-expand-lg app-navbar">
      <div className="container app-navbar-inner">
        <Link className="brand-button" to="/" onClick={cerrarMenu}>
          <img className="navbar-logo" src={logoAquaSelect} alt="Logo AquaSelect" />
          <span>
            <strong>AquaSelect</strong>
            <small>Evaluaciones psicolaborales</small>
          </span>
        </Link>

        <NotificationMenu usuario={usuario} solicitudes={solicitudes} vacantes={vacantes} esEvaluador={esEvaluador} />
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="menuPrincipal"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto(!menuAbierto)}
          aria-label="Abrir menú"
        >
          <svg
            className="hamburguesa"
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
        </button>

        <div className={`collapse navbar-collapse ${menuAbierto ? "show" : ""}`} id="menuPrincipal">
          <div className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
            <NavLink end to="/" className={clase} onClick={cerrarMenu}>
              Inicio
            </NavLink>

            {esAnalista && (
              <>
                <NavLink to="/candidatos" className={clase} onClick={cerrarMenu}>
                  Candidatos
                </NavLink>
                <NavLink to="/solicitudes" className={clase} onClick={cerrarMenu}>
                  Solicitudes
                </NavLink>
                <NavLink to="/vacantes" className={clase} onClick={cerrarMenu}>
                  Vacantes
                </NavLink>
              </>
            )}

            {esEvaluador && (
              <NavLink
                to="/mis-solicitudes"
                className={({ isActive }) =>
                  `nav-link ${isActive || enMisSolicitudes ? "active" : ""}`
                }
                onClick={cerrarMenu}
              >
                Mis solicitudes
              </NavLink>
            )}

            <NavLink to="/indicadores" className={clase} onClick={cerrarMenu}>
              Indicadores
            </NavLink>

            <div className="user-menu ms-lg-3">
              <div className="user-avatar">{usuario.nombre.charAt(0)}</div>
              <div className="user-info">
                <strong>{usuario.nombre}</strong>
                <small>{usuario.rol}</small>
              </div>
            </div>

            <button className="btn btn-outline-light btn-sm logout-button" onClick={onLogout}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default AppNavbar;
