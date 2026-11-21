import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logoAquaSelect from "../../docs/img/logo-aquaselect.png";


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
