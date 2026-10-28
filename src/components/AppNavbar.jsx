import { Link, NavLink, useLocation } from "react-router-dom";
import logoAquaSelect from "../../docs/img/logo-aquaselect.png";


function AppNavbar({ usuario, onLogout }) {
  const { pathname } = useLocation();

  function cerrarMenu() {
    const menu = document.getElementById("menuPrincipal");
    if (menu?.classList.contains("show")) {
      window.bootstrap?.Collapse.getOrCreateInstance(menu).hide();
    }
  }

  const esAnalista = usuario.rol === "Analista de Reclutamiento";
  const esEvaluador = usuario.rol === "Profesional Evaluador";

  const clase = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

  const enMisSolicitudes = esEvaluador && pathname.startsWith("/solicitudes/");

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
          data-bs-toggle="collapse"
          data-bs-target="#menuPrincipal"
          aria-controls="menuPrincipal"
          aria-expanded="false"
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

        <div className="collapse navbar-collapse" id="menuPrincipal">
          <div className="navbar-nav ms-auto align-items-lg-center gap-lg-1" onClick={cerrarMenu}>
            <NavLink end to="/" className={clase}>
              Inicio
            </NavLink>

            {esAnalista && (
              <>
                <NavLink to="/candidatos" className={clase}>
                  Candidatos
                </NavLink>
                <NavLink to="/solicitudes" className={clase}>
                  Solicitudes
                </NavLink>
              </>
            )}

            {esEvaluador && (
              <NavLink
                to="/mis-solicitudes"
                className={({ isActive }) =>
                  `nav-link ${isActive || enMisSolicitudes ? "active" : ""}`
                }
              >
                Mis solicitudes
              </NavLink>
            )}

            <NavLink to="/indicadores" className={clase}>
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
