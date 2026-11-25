import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logoAquaSelect from "../assets/logo-aquaselect-docs.png";
import logoAquaSelectIcon from "../assets/logo-aquaselect-icon.png";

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
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    chevron: <path d="m9 18 6-6-6-6" />
  };

  return <svg {...props}>{iconos[nombre] || null}</svg>;
}

function DashboardNavbar({ usuario, onLogout, esAnalista, esEvaluador }) {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const enlaces = [
    { to: "/", label: "Inicio", icono: "home", end: true },
    ...(esAnalista
      ? [
          { to: "/solicitudes", label: "Solicitudes", icono: "requests" },
          { to: "/candidatos", label: "Candidatos", icono: "candidates" },
          { to: "/vacantes", label: "Vacantes", icono: "vacancies" }
        ]
      : esEvaluador
        ? [{ to: "/mis-solicitudes", label: "Mis solicitudes", icono: "requests" }]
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
          aria-label="Cerrar menÃº de navegaciÃ³n"
          onClick={cerrarMenu}
        />
      )}

      <aside className={`dashboard-sidebar ${menuMovilAbierto ? "is-open" : ""}`} aria-label="NavegaciÃ³n principal">
        <div className="dashboard-sidebar-brand">
          <span className="dashboard-brand-symbol"><img src={logoAquaSelectIcon} alt="" /></span>
          <strong>AquaSelect</strong>
        </div>

        <nav className="dashboard-side-nav">
          {enlaces.map((enlace) => (
            <NavLink
              key={enlace.to}
              to={enlace.to}
              end={enlace.end}
              onClick={cerrarMenu}
              className={({ isActive }) => `dashboard-side-link${isActive ? " active" : ""}`}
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
            aria-label="Salir de la cuenta"
            title="Salir de la cuenta"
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
            aria-label={menuMovilAbierto ? "Cerrar menÃº" : "Abrir menÃº"}
            aria-expanded={menuMovilAbierto}
          >
            <IconoPanel nombre={menuMovilAbierto ? "close" : "menu"} size={22} />
          </button>
          <Link to="/" className="dashboard-breadcrumb-home">AquaSelect</Link>
          <IconoPanel nombre="chevron" size={15} />
          <strong>Panel principal</strong>
        </div>
        <button type="button" className="dashboard-logout-button" onClick={onLogout}>
          <IconoPanel nombre="logout" size={17} />
          <span>Cerrar sesiÃ³n</span>
        </button>
      </header>
    </>
  );
}

function AppNavbar({ usuario, onLogout }) {
  const { pathname } = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  const esAnalista = usuario.rol === "Analista de Reclutamiento";
  const esEvaluador = usuario.rol === "Profesional Evaluador";

  const clase = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

  const enMisSolicitudes = esEvaluador && pathname.startsWith("/solicitudes/");

  if (pathname === "/") {
    return (
      <DashboardNavbar
        usuario={usuario}
        onLogout={onLogout}
        esAnalista={esAnalista}
        esEvaluador={esEvaluador}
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

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="menuPrincipal"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto(!menuAbierto)}
          aria-label="Abrir menÃº"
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
              Cerrar sesiÃ³n
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default AppNavbar;


