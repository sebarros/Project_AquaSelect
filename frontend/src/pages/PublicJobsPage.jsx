import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logoAquaSelect from "../assets/logo-aquaselect-docs.png";

function PublicJobsPage() {
  const [navbarDesplazado, setNavbarDesplazado] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    document.title = "AquaSelect | Portal de empleos";
  }, []);

  useEffect(() => {
    const actualizarNavbar = () => setNavbarDesplazado(window.scrollY > 8);
    actualizarNavbar();
    window.addEventListener("scroll", actualizarNavbar, { passive: true });
    return () => window.removeEventListener("scroll", actualizarNavbar);
  }, []);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <div className="public-portal public-jobs-page">
      <header className={`public-nav${navbarDesplazado ? " is-scrolled" : ""}`}>
        <div className="public-nav-inner">
          <Link to="/empleos" className="public-brand" onClick={cerrarMenu}>
            <img src={logoAquaSelect} alt="AquaSelect" />
            <span><strong>AquaSelect</strong><small>Personas que impulsan organizaciones</small></span>
          </Link>
          <button
            type="button"
            className="public-mobile-menu-toggle public-jobs-menu-toggle"
            aria-label={menuAbierto ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            aria-expanded={menuAbierto}
            aria-controls="public-jobs-navigation"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            <span /><span /><span />
          </button>
          <nav
            id="public-jobs-navigation"
            className={`public-jobs-nav-links${menuAbierto ? " is-open" : ""}`}
            aria-label="Navegación principal"
          >
            <a href="#nosotros" onClick={cerrarMenu}>¿Quiénes somos?</a>
            <a href="#mision-vision" onClick={cerrarMenu}>Misión y Visión</a>
            <a href="#valores" onClick={cerrarMenu}>Nuestros valores</a>
            <Link to="/oportunidades" onClick={cerrarMenu}>Oportunidades</Link>
            <Link className="public-login-link" to="/login" onClick={cerrarMenu}>Acceso equipo</Link>
          </nav>
        </div>
      </header>

      <section className="public-hero public-jobs-hero">
        <div className="public-hero-content">
          <span className="public-kicker">AquaChile · Más de 40 años llevando lo mejor del sur al mundo</span>
          <h1><span>Cultivamos excelencia.</span><em>Cosechamos calidad de origen</em></h1>
          <p>Impulsamos una acuicultura sustentable en el sur de Chile, conectando talento, innovación y respeto por el entorno marino para entregar alimentos saludables al mundo.</p>
          <Link className="btn btn-light btn-lg public-hero-button" to="/oportunidades">Explorar oportunidades <span>→</span></Link>
        </div>
        <div className="public-hero-aside"><span>Nuestro propósito</span><strong>Producir calidad.<br />Desarrollar talento local.</strong></div>
      </section>

      <section className="public-about" id="nosotros">
        <h2>¿Quiénes somos?</h2>
        <div className="public-about-copy">
          <p>Somos una empresa productora de salmones nacida en el sur de Chile y orgullosa de sus raíces. Alimentamos mensualmente, de forma rica y saludable, a más de 150 millones de personas en todo el mundo, con salmones que han sido cultivados y procesados en nuestra Patagonia.</p>
          <p>Producto de la integración de la antigua AquaChile, Los Fiordos, Salmones Magallanes y los activos del área salmones de Friosur, somos la empresa productora más grande en Chile y la segunda a nivel mundial.</p>
        </div>
      </section>

      <section className="public-purpose-grid" id="mision-vision" aria-label="Misión y visión">
        <article className="public-purpose-card">
          <div className="public-purpose-card-heading">
            <span className="public-kicker public-kicker-blue">NUESTRA MISIÓN</span>
          </div>
          <h2>Conectar con sentido.</h2>
          <p>Facilitar el desarrollo de una acuicultura sostenible mediante procesos de cultivo y elaboración seguros, responsables y centrados en el talento local, generando valor duradero para nuestros equipos, clientes y comunidades costeras del sur de Chile.</p>
        </article>

        <article className="public-purpose-card">
          <div className="public-purpose-card-heading">
            <span className="public-kicker public-kicker-blue">NUESTRA VISIÓN</span>
          </div>
          <h2 className="public-purpose-title-vision">Un futuro con más oportunidades.</h2>
          <p>Ser un referente en la industria salmonera por nuestra excelencia operativa, liderazgo en acuicultura responsable, capacidad de innovación y por construir equipos humanos comprometidos que crecen junto a la compañía.</p>
        </article>
      </section>

      <section className="public-values" id="valores">
        <div className="public-section-heading"><div><span className="public-kicker public-kicker-blue">Nuestros valores</span><h2>Valores que guían nuestro trabajo</h2><p>Principios que se reflejan en cada decisión y en cada vínculo.</p></div></div>
        <div className="public-values-grid">
          <article><h3>Integridad</h3><p>Actuamos con ética, confidencialidad y transparencia en cada etapa.</p></article>
          <article><h3>Respeto</h3><p>Reconocemos la singularidad, dignidad y potencial de cada persona.</p></article>
          <article><h3>Excelencia</h3><p>Buscamos calidad y mejora continua con rigor y responsabilidad.</p></article>
          <article><h3>Colaboración</h3><p>Construimos soluciones junto a clientes, candidatos y equipos.</p></article>
          <article><h3>Inclusión</h3><p>Promovemos procesos justos que valoran distintas experiencias y miradas.</p></article>
          <article><h3>Innovación</h3><p>Exploramos nuevas herramientas para tomar mejores decisiones.</p></article>
        </div>
      </section>





      <section className="public-cta"><div><span className="public-kicker">TU TALENTO TIENE LUGAR</span><h2>¿Te gustaría crecer junto a nosotros?</h2><p>Conoce las oportunidades disponibles y encuentra tu próximo desafío.</p></div><Link to="/oportunidades" className="btn btn-light">Explorar oportunidades →</Link></section>
      <footer className="public-footer">
        <div className="public-footer-brand"><img src={logoAquaSelect} alt="" /><strong>AquaSelect</strong></div>
        <span>Tu información se utiliza solo para fines de selección.</span>
        <Link to="/login">Acceso interno</Link>
      </footer>
    </div>
  );
}
export default PublicJobsPage;
