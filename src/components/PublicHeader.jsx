import { Link } from "react-router-dom";
import logoAquaSelect from "../assets/logo-aquaselect.png";

function PublicHeader({ volverA, volverTexto = "Volver", sinAcceso = false }) {
  return (
    <header className="public-nav">
      <div className="public-nav-inner">
        <Link to="/empleos" className="public-brand">
          <img src={logoAquaSelect} alt="AquaSelect" />
          <span>
            <strong>AquaSelect</strong>
            <small>Portal de empleos</small>
          </span>
        </Link>
        <nav aria-label="Navegación del portal">
          {volverA && (
            <Link to={volverA} className="public-back-button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></svg>
              {volverTexto}
            </Link>
          )}
          {!sinAcceso && <Link className="public-login-link" to="/login">Acceso equipo</Link>}
        </nav>
      </div>
    </header>
  );
}

export default PublicHeader;
