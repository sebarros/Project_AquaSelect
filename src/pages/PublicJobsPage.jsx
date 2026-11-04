import { Link } from "react-router-dom";
import logoAquaSelect from "../../docs/img/logo-aquaselect.png";

function PublicJobsPage({ vacantes }) {
  const disponibles = vacantes.filter((v) => v.estado === "Publicada");
  return (
    <div className="public-portal">
      <header className="public-nav">
        <div className="public-nav-inner">
          <Link to="/empleos" className="public-brand">
            <img src={logoAquaSelect} alt="AquaSelect" />
            <span><strong>AquaSelect</strong><small>Personas que impulsan organizaciones</small></span>
          </Link>
          <nav>
            <a href="#nosotros">Quiénes somos</a>
            <a href="#oportunidades">Oportunidades</a>
            <Link className="public-login-link" to="/login">Acceso equipo</Link>
          </nav>
        </div>
      </header>

      <section className="public-hero">
        <div className="public-hero-content">
          <span className="public-kicker">TALENTO · DESARROLLO · OPORTUNIDADES</span>
          <h1>Tu próximo desafío<br /><em>comienza aquí.</em></h1>
          <p>En AquaSelect conectamos personas con oportunidades para crecer, aportar y construir equipos extraordinarios.</p>
          <a className="btn btn-light btn-lg public-hero-button" href="#oportunidades">Explorar oportunidades <span>→</span></a>
        </div>
        <div className="public-hero-aside"><span>Creemos en el talento</span><strong>Las buenas<br />historias<br />comienzan<br />con una oportunidad.</strong></div>
      </section>

      <section className="public-about" id="nosotros">
        <div><span className="public-kicker public-kicker-blue">SOBRE AQUASELECT</span><h2>Personas al centro.<br />Talento con propósito.</h2></div>
        <p>Somos un equipo enfocado en conectar capacidades, motivaciones y desafíos profesionales. Queremos que cada proceso de selección sea una experiencia clara, cercana y respetuosa, desde la primera postulación.</p>
      </section>

      <section className="public-jobs-section" id="oportunidades">
        <div className="public-section-heading"><div><span className="public-kicker public-kicker-blue">TRABAJA CON NOSOTROS</span><h2>Oportunidades abiertas</h2><p>Encuentra el desafío que mejor se conecta con tu experiencia.</p></div><span className="public-count">{disponibles.length} {disponibles.length === 1 ? "vacante" : "vacantes"}</span></div>
        {disponibles.length ? <div className="public-job-grid">{disponibles.map((vacante) => (
          <article className="public-job-card" key={vacante.id}>
            <div className="public-job-top"><span>{vacante.area}</span><span className="public-job-arrow">↗</span></div>
            <h3>{vacante.titulo}</h3>
            <p>{vacante.descripcion}</p>
            <div className="public-job-meta"><span>⌖ {vacante.ubicacion}</span><span>◷ {vacante.modalidad}</span><span>▤ {vacante.jornada}</span></div>
            <Link className="btn btn-primary public-apply-button" to={`/postular/${vacante.id}`}>Postula aquí <span>→</span></Link>
          </article>
        ))}</div> : <div className="public-empty"><h3>Estamos preparando nuevas oportunidades</h3><p>En este momento no tenemos vacantes publicadas. Vuelve pronto para conocer nuevas búsquedas.</p></div>}
      </section>
      <section className="public-cta"><div><span className="public-kicker">TU TALENTO TIENE LUGAR</span><h2>¿Listo para dar el siguiente paso?</h2><p>Revisa nuestras oportunidades y completa tu postulación en pocos minutos.</p></div><a href="#oportunidades" className="btn btn-light">Ver vacantes disponibles →</a></section>
      <footer className="public-footer"><div className="public-footer-brand"><img src={logoAquaSelect} alt="" /><strong>AquaSelect</strong></div><span>Conectamos talento con nuevas oportunidades.</span><Link to="/login">Acceso interno</Link></footer>
    </div>
  );
}
export default PublicJobsPage;
