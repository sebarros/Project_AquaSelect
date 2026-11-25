import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import logoAquaSelect from "../assets/logo-aquaselect-docs.png";
import { normalizarRut } from "../utils/rut";
import { normalizarListaVacante } from "../utils/vacancies";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarTelefonoChileno(valor) {
  let digitos = String(valor ?? "").replace(/\D/g, "");
  if (digitos.startsWith("56") && digitos.length === 11) digitos = digitos.slice(2);
  return /^[2-9]\d{8}$/.test(digitos);
}

function validarArchivoCv(archivo) {
  if (!archivo) return "Adjunta tu currículum en formato PDF para continuar.";
  if (!archivo.name.toLowerCase().endsWith(".pdf") || (archivo.type && archivo.type !== "application/pdf")) {
    return "El archivo debe tener formato PDF.";
  }
  if (archivo.size > 5 * 1024 * 1024) return "El CV no puede superar los 5 MB.";
  return "";
}

function lineasVacante(valor) {
  // Acepta arreglos del nuevo modelo y textos antiguos mientras dure la transición.
  return normalizarListaVacante(valor);
}

function FieldIcon({ type }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    focusable: "false"
  };

  const paths = {
    user: <><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20c.6-3.3 2.8-5 6.5-5s5.9 1.7 6.5 5" /></>,
    email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    phone: <path d="M7 3.8h3l1.4 4-2 1.5a15 15 0 0 0 5.3 5.3l1.5-2 4 1.4v3c0 1.1-.9 2-2 2C10 19 5 14 5 5.8c0-1.1.9-2 2-2Z" />,
    rut: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M6 15c.5-1.2 1.5-1.8 3-1.8s2.5.6 3 1.8M15 9h3M15 13h3" /></>,
    message: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.7 8.7 0 0 1-3.5-.7L4 20l1.3-3.6A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 2.9 8 7Z" /><path d="M8 11h8M8 14h5" /></>,
    userBadge: <><circle cx="12" cy="8" r="3" /><path d="M5 20c.6-3.3 2.8-5 7-5s6.4 1.7 7 5" /><path d="M18 4.5h3v3" /></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>
  };

  return <svg {...common}>{paths[type] || paths.user}</svg>;
}

function validarCampo(campo, valor, archivo = null) {
  const texto = String(valor ?? "").trim();
  switch (campo) {
    case "nombre":
      return texto.length < 2 ? "Por favor ingresa tu nombre completo." : "";
    case "correo":
      if (!texto) return "Ingresa tu correo electrónico.";
      return EMAIL_REGEX.test(texto) ? "" : "Ingresa un correo electrónico válido.";
    case "telefono":
      if (!texto) return "Ingresa tu teléfono de contacto.";
      return validarTelefonoChileno(texto) ? "" : "Ingresa un teléfono de contacto válido.";
    case "rut":
      if (!texto) return "Ingresa tu RUT.";
      return normalizarRut(texto) ? "" : "Ingresa un RUT chileno válido, incluyendo su dígito verificador.";
    case "cv":
      return validarArchivoCv(archivo);
    default:
      return "";
  }
}

function PublicApplicationPage({ vacantes, onApply }) {
  const { id } = useParams();
  const vacante = vacantes.find((v) => v.id === Number(id) && v.estado === "Publicada");
  const [form, setForm] = useState({ nombre: "", correo: "", telefono: "", rut: "", motivacion: "" });
  const [cv, setCv] = useState(null);
  const [cvArrastrado, setCvArrastrado] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [vacanteEnviada, setVacanteEnviada] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [navbarDesplazado, setNavbarDesplazado] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    const actualizarNavbar = () => setNavbarDesplazado(window.scrollY > 8);
    actualizarNavbar();
    window.addEventListener("scroll", actualizarNavbar, { passive: true });
    return () => window.removeEventListener("scroll", actualizarNavbar);
  }, []);

  function cambiarCampo(campo, valor) {
    setForm((actual) => ({ ...actual, [campo]: valor }));
    setFieldErrors((actuales) => {
      if (!actuales[campo]) return actuales;
      return { ...actuales, [campo]: validarCampo(campo, valor) };
    });
    if (error) setError("");
  }

  function cambiarCv(archivo) {
    setCv(archivo);
    setFieldErrors((actuales) => ({ ...actuales, cv: validarCampo("cv", "", archivo) }));
    if (error) setError("");
  }

  function manejarArrastreCv(event) {
    event.preventDefault();
    event.stopPropagation();
    if (event.type === "dragover") setCvArrastrado(true);
    if (event.type === "dragleave") setCvArrastrado(false);
  }

  function soltarCv(event) {
    event.preventDefault();
    event.stopPropagation();
    setCvArrastrado(false);
    const archivo = event.dataTransfer?.files?.[0];
    if (archivo) cambiarCv(archivo);
  }

  async function submit(event) {
    event.preventDefault();
    if (enviando) return;

    const errores = {
      nombre: validarCampo("nombre", form.nombre),
      correo: validarCampo("correo", form.correo),
      telefono: validarCampo("telefono", form.telefono),
      rut: validarCampo("rut", form.rut),
      cv: validarCampo("cv", "", cv)
    };
    const erroresActivos = Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => Boolean(mensaje)));
    setFieldErrors(erroresActivos);
    if (Object.keys(erroresActivos).length > 0) {
      setError("");
      return;
    }

    const rutNormalizado = normalizarRut(form.rut);
    setEnviando(true);
    setError("");
    try {
      const contenidoCv = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const resultadoLectura = String(reader.result || "");
          const separador = resultadoLectura.indexOf(",");
          if (separador < 0) reject(new Error("No fue posible leer el PDF."));
          else resolve(resultadoLectura.slice(separador + 1));
        };
        reader.onerror = () => reject(new Error("No fue posible leer el PDF."));
        reader.readAsDataURL(cv);
      });

      const resultado = await onApply({
        ...form,
        nombre: form.nombre.trim(),
        correo: form.correo.trim().toLowerCase(),
        telefono: form.telefono.trim(),
        rut: rutNormalizado,
        cv: {
          filename: cv.name,
          contentType: "application/pdf",
          contentBase64: contenidoCv
        }
      }, vacante);

      if (!resultado.ok) {
        setError(resultado.error);
        return;
      }
      setVacanteEnviada(vacante);
      setEnviado(true);
    } catch (submitError) {
      console.error("No se pudo completar la postulación:", submitError);
      setError("No se pudo enviar la postulación. Inténtalo nuevamente.");
    } finally {
      setEnviando(false);
    }
  }

  const navbar = (
    <header className={`public-nav public-application-nav${navbarDesplazado ? " is-scrolled" : ""}`}>
      <div className="public-nav-inner public-application-nav-inner">
        <Link to="/empleos" className="public-brand">
          <img src={logoAquaSelect} alt="AquaSelect" />
          <span><strong>AquaSelect</strong><small>Portal de empleos</small></span>
        </Link>
        <button
          type="button"
          className="public-mobile-menu-toggle public-application-menu-toggle"
          aria-label={menuAbierto ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
          aria-expanded={menuAbierto}
          aria-controls="public-application-navigation"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
        >
          <span /><span /><span />
        </button>
        <nav
          id="public-application-navigation"
          className={`public-application-nav-links${menuAbierto ? " is-open" : ""}`}
          aria-label="Navegación del portal"
        >
          <Link to="/empleos" onClick={() => setMenuAbierto(false)}>Inicio</Link>
          <Link to="/oportunidades" onClick={() => setMenuAbierto(false)}>Oportunidades</Link>
          <Link to={`/postular/${id}`} className="public-application-nav-current" aria-current="page" onClick={() => setMenuAbierto(false)}>Postulación</Link>
          <Link to="/oportunidades" className="public-back-link public-application-back-link" onClick={() => setMenuAbierto(false)}>
            <span aria-hidden="true">←</span> Volver a vacantes
          </Link>
        </nav>
      </div>
    </header>
  );

  const footer = (
    <footer className="public-footer">
      <div className="public-footer-brand">
        <img src={logoAquaSelect} alt="" />
        <strong>AquaSelect</strong>
      </div>
      <span>Tu información se utiliza solo para fines de selección.</span>
      <Link to="/login">Acceso interno</Link>
    </footer>
  );

  if (enviado && vacanteEnviada) {
    return (
      <div className="public-portal public-application-wrap">
        {navbar}
        <main className="public-application-card public-success-card">
          <div className="public-success-icon">✓</div>
          <span className="public-kicker public-kicker-blue">POSTULACIÓN RECIBIDA</span>
          <h1>¡Gracias por postular!</h1>
          <p>Tu postulación para <strong>{vacanteEnviada.titulo}</strong> fue registrada correctamente. El equipo de reclutamiento podrá revisar tus antecedentes desde el sistema interno.</p>
          <Link className="btn btn-primary" to="/oportunidades">Volver a vacantes</Link>
        </main>
        {footer}
      </div>
    );
  }

  if (!vacante) {
    return (
      <div className="public-portal public-application-wrap">
        {navbar}
        <main className="public-application-card public-application-unavailable">
          <h1>Esta vacante ya no está disponible</h1>
          <p>Puede que el proceso haya finalizado o que la publicación haya sido retirada.</p>
          <Link className="btn btn-primary" to="/oportunidades">Volver a vacantes</Link>
        </main>
        {footer}
      </div>
    );
  }

  return (
    <div className="public-portal public-application-wrap">
      {navbar}
      <main className="public-application-layout">
          <aside className="public-application-info">
            <section className="public-vacancy-info-card public-vacancy-overview-card">
              <span className="public-vacancy-kicker"><span aria-hidden="true">●</span> POSTULACIÓN</span>
              <h1>{vacante.titulo}</h1>
              <p className="public-vacancy-description">{vacante.descripcion}</p>
              <div className="public-vacancy-card-divider" />
              <div className="public-vacancy-section-heading">
                <span className="public-vacancy-section-icon" aria-hidden="true">ⓘ</span>
                <h2>Información general</h2>
              </div>
              <div className="public-vacancy-facts">
                <div className="public-vacancy-fact">
                  <span className="public-vacancy-fact-icon" aria-hidden="true">⌖</span>
                  <p><strong>Ubicación:</strong> {vacante.ubicacion}</p>
                </div>
                <div className="public-vacancy-fact">
                  <span className="public-vacancy-fact-icon" aria-hidden="true">▦</span>
                  <p><strong>Modalidad:</strong> {vacante.modalidad}</p>
                </div>
                <div className="public-vacancy-fact">
                  <span className="public-vacancy-fact-icon" aria-hidden="true">◷</span>
                  <p><strong>Jornada:</strong> {vacante.jornada}</p>
                </div>
                <div className="public-vacancy-fact">
                  <span className="public-vacancy-fact-icon" aria-hidden="true">▤</span>
                  <p><strong>Contrato:</strong> {vacante.tipoContrato}</p>
                </div>
                <div className="public-vacancy-fact">
                  <span className="public-vacancy-fact-icon" aria-hidden="true">$</span>
                  <p><strong>Renta:</strong> {vacante.salario || "A convenir"}</p>
                  <p><strong>Cupos:</strong> {vacante.cupos ?? 1}</p>
                </div>
              </div>
            </section>

            {lineasVacante(vacante.responsabilidades).length > 0 && (
              <section className="public-vacancy-info-card public-vacancy-detail-card">
                <div className="public-vacancy-section-heading">
                  <span className="public-vacancy-section-icon" aria-hidden="true">▤</span>
                  <h2>Responsabilidades</h2>
                </div>
                <ul className="public-vacancy-detail-list">
                  {lineasVacante(vacante.responsabilidades).map((item, index) => (
                    <li key={`responsabilidad-${index}`}><span aria-hidden="true">✓</span>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {lineasVacante(vacante.requisitos).length > 0 && (
              <section className="public-vacancy-info-card public-vacancy-detail-card">
                <div className="public-vacancy-section-heading">
                  <span className="public-vacancy-section-icon" aria-hidden="true">◇</span>
                  <h2>Requisitos</h2>
                </div>
                <ul className="public-vacancy-detail-list">
                  {lineasVacante(vacante.requisitos).map((item, index) => (
                    <li key={`requisito-${index}`}><span aria-hidden="true">✓</span>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {lineasVacante(vacante.beneficios).length > 0 && (
              <section className="public-vacancy-info-card public-vacancy-detail-card">
                <div className="public-vacancy-section-heading">
                  <span className="public-vacancy-section-icon" aria-hidden="true">✧</span>
                  <h2>Beneficios</h2>
                </div>
                <ul className="public-vacancy-detail-list">
                  {lineasVacante(vacante.beneficios).map((item, index) => (
                    <li key={`beneficio-${index}`}><span aria-hidden="true">✓</span>{item}</li>
                  ))}
                </ul>
              </section>
            )}
          </aside>

          <section className="public-application-card">
            <span className="public-kicker public-kicker-blue">DA EL SIGUIENTE PASO</span>
            <div className="public-form-title-row">
              <h2>Completa tus datos</h2>
            </div>
            <p>Cuéntanos cómo podemos contactarte. Los campos marcados con * son obligatorios.</p>
            <form onSubmit={submit} noValidate>
              <label htmlFor="post-nombre">Nombre completo *</label>
              <div className="public-input-with-icon">
                <FieldIcon type="user" />
                <input
                id="post-nombre"
                className={`form-control${fieldErrors.nombre ? " is-invalid" : ""}`}
                autoComplete="name"
                required
                value={form.nombre}
                onChange={(e) => cambiarCampo("nombre", e.target.value)}
                placeholder="Ej. Camila González"
                aria-invalid={Boolean(fieldErrors.nombre)}
                aria-describedby={fieldErrors.nombre ? "post-nombre-error" : undefined}
                />
              </div>
              {fieldErrors.nombre && <small id="post-nombre-error" className="public-field-error" role="alert">{fieldErrors.nombre}</small>}

              <label htmlFor="post-correo">Correo electrónico *</label>
              <div className="public-input-with-icon">
                <FieldIcon type="email" />
                <input
                id="post-correo"
                className={`form-control${fieldErrors.correo ? " is-invalid" : ""}`}
                type="email"
                autoComplete="email"
                required
                value={form.correo}
                onChange={(e) => cambiarCampo("correo", e.target.value)}
                placeholder="nombre@correo.com"
                aria-invalid={Boolean(fieldErrors.correo)}
                aria-describedby={fieldErrors.correo ? "post-correo-error" : undefined}
                />
              </div>
              {fieldErrors.correo && <small id="post-correo-error" className="public-field-error" role="alert">{fieldErrors.correo}</small>}

              <label htmlFor="post-telefono">Teléfono *</label>
              <div className="public-input-with-icon">
                <FieldIcon type="phone" />
                <input
                id="post-telefono"
                className={`form-control${fieldErrors.telefono ? " is-invalid" : ""}`}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={form.telefono}
                onChange={(e) => cambiarCampo("telefono", e.target.value)}
                placeholder="+56 9 1234 5678"
                aria-invalid={Boolean(fieldErrors.telefono)}
                aria-describedby={fieldErrors.telefono ? "post-telefono-error" : undefined}
                />
              </div>
              {fieldErrors.telefono && <small id="post-telefono-error" className="public-field-error" role="alert">{fieldErrors.telefono}</small>}

              <label htmlFor="post-rut">RUT *</label>
              <div className="public-input-with-icon">
                <FieldIcon type="rut" />
                <input
                id="post-rut"
                className={`form-control${fieldErrors.rut ? " is-invalid" : ""}`}
                type="text"
                inputMode="text"
                autoComplete="off"
                maxLength={12}
                required
                value={form.rut}
                onChange={(e) => cambiarCampo("rut", e.target.value.toUpperCase())}
                placeholder="Ej. 12.345.678-5"
                aria-invalid={Boolean(fieldErrors.rut)}
                aria-describedby={`post-rut-ayuda${fieldErrors.rut ? " post-rut-error" : ""}`}
                />
              </div>
              <small id="post-rut-ayuda" className="public-field-help">Ingresa tu RUT con dígito verificador.</small>
              {fieldErrors.rut && <small id="post-rut-error" className="public-field-error" role="alert">{fieldErrors.rut}</small>}

              <label htmlFor="post-cv" className="public-cv-field-label">Currículum vitae (PDF) *</label>
              <div
                className={`public-cv-dropzone${cvArrastrado ? " is-dragging" : ""}${fieldErrors.cv ? " is-invalid" : ""}`}
                onDragOver={manejarArrastreCv}
                onDragLeave={manejarArrastreCv}
                onDrop={soltarCv}
              >
                <input
                  id="post-cv"
                  className="public-file-native"
                  type="file"
                  accept=".pdf,application/pdf"
                  required
                  onChange={(e) => cambiarCv(e.target.files?.[0] || null)}
                  aria-invalid={Boolean(fieldErrors.cv)}
                  aria-describedby={`post-cv-ayuda${fieldErrors.cv ? " post-cv-error" : ""}`}
                />
                <label htmlFor="post-cv" className="public-cv-dropzone-content">
                  <span className="public-cv-upload-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <path d="M14 2v6h6M12 18v-7m-3 3 3-3 3 3" />
                    </svg>
                  </span>
                  {cv ? (
                    <span className="public-cv-upload-copy"><strong>Archivo seleccionado</strong><span>{cv.name}</span></span>
                  ) : (
                    <span className="public-cv-upload-copy"><span><strong>Haz clic para subir</strong> o arrastra tu archivo aquí</span><small>Solo archivos PDF (máx. 5 MB)</small></span>
                  )}
                </label>
              </div>
              <small id="post-cv-ayuda" className="public-field-help">Formato PDF, tamaño máximo 5 MB. El archivo se adjuntará al correo de postulación.</small>
              {fieldErrors.cv && <small id="post-cv-error" className="public-field-error" role="alert">{fieldErrors.cv}</small>}

              <label htmlFor="post-motivacion">Cuéntanos brevemente sobre tu interés <span>(opcional)</span></label>
              <textarea
                id="post-motivacion"
                className="form-control public-motivation-textarea"
                rows="4"
                maxLength={500}
                value={form.motivacion}
                onChange={(e) => cambiarCampo("motivacion", e.target.value)}
                placeholder="¿Qué te motiva a postular a esta oportunidad?"
              />
              <small className="public-character-count">{form.motivacion.length} / 500 caracteres</small>

              {error && <div className="alert alert-danger mt-3" role="alert">{error}</div>}
              <p className="public-privacy-note"><FieldIcon type="lock" /><span>Al enviar tu postulación, autorizas el uso de tus datos, RUT y currículum exclusivamente para gestionar tu participación en este proceso de selección.</span></p>
              <button className="btn btn-primary btn-lg w-100" type="submit" disabled={enviando}>
                {enviando ? "Enviando postulación..." : "Enviar postulación"} {!enviando && <span>→</span>}
              </button>
            </form>
          </section>
        </main>
      {footer}
    </div>
  );
}

export default PublicApplicationPage;
