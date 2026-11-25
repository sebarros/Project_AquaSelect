import { useEffect } from "react";
import { Link } from "react-router-dom";
import logoAquaSelect from "../assets/logo-aquaselect.png";

const PASOS = [
  ["1", "Elige una vacante", "Revisa el detalle del cargo y sus requisitos."],
  ["2", "Completa tus datos", "Te toma solo un par de minutos."],
  ["3", "Evaluación", "Un evaluador revisa tu postulación y te contacta."]
];

function PublicLandingPage() {
  useEffect(() => {
    document.title = "Portal de empleos | AquaSelect";
  }, []);

  return (
    <main className="login-page">
      <div className="login-background-shape shape-one"></div>
      <div className="login-background-shape shape-two"></div>
      <div className="login-wrapper">
        <section className="login-intro landing-intro">
          <img className="login-logo" src={logoAquaSelect} alt="Logo AquaSelect" />
          <p className="eyebrow">PORTAL DE EMPLEOS · AQUASELECT</p>
          <h1>Tu próximo desafío comienza aquí</h1>
          <p>
            Conectamos personas con oportunidades para crecer, aportar y construir equipos
            extraordinarios. Cada proceso de selección es claro, cercano y respetuoso, desde la
            primera postulación.
          </p>
        </section>

        <section className="login-card" aria-labelledby="landing-titulo">
          <div className="login-card-header">
            <img className="login-logo-mobile" src={logoAquaSelect} alt="Logo AquaSelect" />
            <p className="eyebrow">TRABAJA CON NOSOTROS</p>
            <h2 id="landing-titulo">Encuentra tu oportunidad</h2>
            <p>Postular es simple. Así funciona el proceso:</p>
          </div>
          <ol className="landing-steps">
            {PASOS.map(([n, titulo, texto]) => (
              <li key={n}>
                <b aria-hidden="true">{n}</b>
                <span><strong>{titulo}</strong><small>{texto}</small></span>
              </li>
            ))}
          </ol>
          <Link className="btn btn-primary btn-lg w-100" to="/empleos/vacantes">
            Explorar oportunidades <span aria-hidden="true">→</span>
          </Link>
          <div className="login-public-link">
            ¿Eres parte del equipo? <Link to="/login">Acceso interno</Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default PublicLandingPage;
