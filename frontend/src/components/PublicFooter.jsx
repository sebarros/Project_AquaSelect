import { Link } from "react-router-dom";
import logoAquaSelect from "../assets/logo-aquaselect.png";

function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer-brand">
        <img src={logoAquaSelect} alt="" />
        <strong>AquaSelect</strong>
      </div>
      <span>Tu información se utiliza solo para fines de selección.</span>
      <Link to="/login">Acceso interno</Link>
    </footer>
  );
}

export default PublicFooter;
