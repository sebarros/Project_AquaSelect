import { Link } from "react-router-dom";
import logoAquaSelect from "../../docs/img/logo-aquaselect.png";

function PublicJobsPage() {
  return (
    <div className="public-portal">
      <header className="public-nav">
        <div className="public-nav-inner">
          <Link to="/empleos" className="public-brand">
            <img src={logoAquaSelect} alt="AquaSelect" />
            <span><strong>AquaSelect</strong><small>Personas que impulsan organizaciones</small></span>
          </Link>
          <nav aria-label="Navegación principal">
            <a href="#nosotros">Quiénes somos</a>
            <a href="#historia">Nuestra historia</a>
            <a href="#valores">Nuestros valores</a>
            <Link to="/oportunidades">Oportunidades</Link>
            <Link className="public-login-link" to="/login">Acceso equipo</Link>
          </nav>
        </div>
      </header>

      <section className="public-hero">
        <div className="public-hero-content">
          <span className="public-kicker">AQUASELECT · PERSONAS · PROPÓSITO</span>
          <h1>El talento transforma.<br /><em>Las personas nos mueven.</em></h1>
          <p>Impulsamos organizaciones conectando personas, capacidades y oportunidades. Creemos que detrás de cada gran equipo hay una historia, un propósito y un potencial por desarrollar.</p>
          <Link className="btn btn-light btn-lg public-hero-button" to="/oportunidades">Explorar oportunidades <span>→</span></Link>
        </div>
        <div className="public-hero-aside"><span>Nuestro propósito</span><strong>Conectar talento.<br />Potenciar equipos.<br />Transformar futuro.</strong></div>
      </section>

      <section className="public-about" id="nosotros">
        <div><span className="public-kicker public-kicker-blue">QUIÉNES SOMOS</span><h2>Personas al centro.<br />Talento con propósito.</h2></div>
        <p>En AquaSelect somos una empresa especializada en selección, evaluación y desarrollo de personas. Acompañamos a organizaciones que buscan construir equipos sólidos, diversos y preparados para sus desafíos. Trabajamos con cercanía, criterios profesionales y procesos transparentes, cuidando la experiencia de cada persona que confía en nosotros.</p>
      </section>

      <section className="public-story" id="historia">
        <div className="public-story-copy"><span className="public-kicker public-kicker-blue">NUESTRA HISTORIA</span><h2>Una idea que creció poniendo a las personas primero.</h2><p>AquaSelect nació en 2018 a partir de la convicción de que los procesos de selección podían ser más humanos, claros y estratégicos. Comenzamos como un equipo pequeño de profesionales de recursos humanos y evaluación, colaborando con empresas que necesitaban identificar talento más allá de un currículum.</p><p>Con el tiempo ampliamos nuestros servicios, incorporamos herramientas digitales y construimos relaciones de largo plazo con clientes y candidatos. Hoy seguimos creciendo con la misma idea que nos dio origen: cada encuentro entre una persona y una oportunidad puede abrir nuevas posibilidades.</p></div>
        <div className="public-story-highlight"><span>Desde 2018</span><strong>Construyendo mejores encuentros entre talento y organizaciones.</strong><small>Experiencia · Cercanía · Evolución</small></div>
      </section>

      <section className="public-purpose-grid">
        <article><span className="public-kicker public-kicker-blue">NUESTRA MISIÓN</span><h2>Conectar con sentido.</h2><p>Facilitar encuentros laborales significativos mediante procesos de selección y evaluación confiables, inclusivos y centrados en las personas, aportando valor sostenible a organizaciones y comunidades.</p></article>
        <article><span className="public-kicker public-kicker-blue">NUESTRA VISIÓN</span><h2>Un futuro con más oportunidades.</h2><p>Ser un referente en gestión de talento por nuestra excelencia profesional, innovación y capacidad de construir relaciones donde las personas y las organizaciones puedan desarrollarse.</p></article>
      </section>

      <section className="public-values" id="valores">
        <div className="public-section-heading"><div><span className="public-kicker public-kicker-blue">LO QUE NOS DEFINE</span><h2>Valores que guían nuestro trabajo</h2><p>Principios que se reflejan en cada decisión y en cada vínculo.</p></div></div>
        <div className="public-values-grid">
          <article><span>01</span><h3>Integridad</h3><p>Actuamos con ética, confidencialidad y transparencia en cada etapa.</p></article>
          <article><span>02</span><h3>Respeto</h3><p>Reconocemos la singularidad, dignidad y potencial de cada persona.</p></article>
          <article><span>03</span><h3>Excelencia</h3><p>Buscamos calidad y mejora continua con rigor y responsabilidad.</p></article>
          <article><span>04</span><h3>Colaboración</h3><p>Construimos soluciones junto a clientes, candidatos y equipos.</p></article>
          <article><span>05</span><h3>Inclusión</h3><p>Promovemos procesos justos que valoran distintas experiencias y miradas.</p></article>
          <article><span>06</span><h3>Innovación</h3><p>Exploramos nuevas herramientas para tomar mejores decisiones.</p></article>
        </div>
      </section>

      <section className="public-culture">
        <div><span className="public-kicker">NUESTRA CULTURA</span><h2>Crecer es un camino que hacemos en equipo.</h2></div>
        <p>Fomentamos una cultura colaborativa, cercana y orientada al aprendizaje. Escuchamos activamente, compartimos conocimiento y promovemos espacios donde las ideas puedan convertirse en mejoras concretas. Nos importa tanto alcanzar resultados como la forma en que los construimos.</p>
      </section>

      <section className="public-innovation">
        <div><span className="public-kicker public-kicker-blue">INNOVACIÓN Y DESARROLLO</span><h2>Miramos hacia adelante sin perder lo esencial.</h2></div>
        <div><p>Integramos soluciones digitales, análisis de información y metodologías actualizadas para hacer más ágiles y consistentes nuestros procesos. La tecnología es una aliada: nos permite dedicar más tiempo a comprender a las personas y entregar mejores experiencias.</p><p>También impulsamos el aprendizaje continuo y el desarrollo de competencias, porque creemos que el talento no es estático: se cultiva con oportunidades, acompañamiento y desafíos.</p></div>
      </section>

      <section className="public-cta"><div><span className="public-kicker">TU TALENTO TIENE LUGAR</span><h2>¿Te gustaría crecer junto a nosotros?</h2><p>Conoce las oportunidades disponibles y encuentra tu próximo desafío.</p></div><Link to="/oportunidades" className="btn btn-light">Explorar oportunidades →</Link></section>
      <footer className="public-footer"><div className="public-footer-brand"><img src={logoAquaSelect} alt="" /><strong>AquaSelect</strong></div><span>Conectamos talento con nuevas oportunidades.</span><Link to="/login">Acceso interno</Link></footer>
    </div>
  );
}
export default PublicJobsPage;
