import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PublicHeader from "../components/PublicHeader";
import PublicFooter from "../components/PublicFooter";
import {
  DISPONIBILIDADES,
  EXPERIENCIAS,
  MAX_MOTIVACION,
  esValido,
  validarPostulacion
} from "../utils/validators";

const FORM_INICIAL = {
  nombre: "",
  correo: "",
  telefono: "",
  ciudad: "",
  experiencia: "",
  disponibilidad: "",
  enlace: "",
  motivacion: "",
  acepta: false
};

const lineas = (texto) => String(texto || "").split("\n").map((l) => l.trim()).filter(Boolean);

function Lista({ titulo, texto }) {
  const items = lineas(texto);
  if (!items.length) return null;
  return (
    <div className="public-detail-block">
      <h3>{titulo}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Campo({ id, label, requerido = false, opcional = false, ayuda, error, children }) {
  return (
    <div className="apply-field">
      <label htmlFor={id}>
        {label}
        {requerido && <span className="apply-required" aria-hidden="true"> *</span>}
        {opcional && <span className="apply-optional"> (opcional)</span>}
      </label>
      {children}
      {ayuda && !error && <small className="apply-help" id={`${id}-ayuda`}>{ayuda}</small>}
      {error && (
        <div className="apply-error" id={`${id}-error`} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}

function PublicApplicationPage({ vacantes, onApply }) {
  const { id } = useParams();
  const vacante = vacantes.find((v) => v.id === Number(id) && v.estado === "Publicada");
  const [form, setForm] = useState(FORM_INICIAL);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [codigo, setCodigo] = useState(null);
  const formRef = useRef(null);

  useEffect(() => {
    document.title = vacante ? `Postular a ${vacante.titulo} | AquaSelect` : "Vacante no disponible | AquaSelect";
    window.scrollTo?.(0, 0);
  }, [vacante]);

  if (!vacante && !codigo) {
    return (
      <div className="public-portal public-application-wrap">
        <PublicHeader volverA="/empleos" volverTexto="Volver al inicio" sinAcceso />
        <div className="public-application-card public-success-card">
          <h1>Esta vacante ya no está disponible</h1>
          <p>Puede que el proceso haya finalizado o que la publicación haya sido retirada.</p>
          <Link className="btn btn-primary" to="/empleos/vacantes">Volver a oportunidades</Link>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const claseInput = (campo, base = "form-control") => `${base}${tocados[campo] && errores[campo] ? " is-invalid" : ""}`;
  const propsInput = (campo) => ({
    id: `post-${campo}`,
    "aria-invalid": Boolean(tocados[campo] && errores[campo]),
    "aria-describedby": tocados[campo] && errores[campo] ? `post-${campo}-error` : undefined,
    onBlur: () => marcar(campo)
  });
  const errorDe = (campo) => (tocados[campo] ? errores[campo] : undefined);

  function marcar(campo) {
    setTocados((t) => ({ ...t, [campo]: true }));
    setErrores(validarPostulacion(form));
  }

  function cambiar(campo, valor) {
    const siguiente = { ...form, [campo]: valor };
    setForm(siguiente);
    setErrorEnvio("");
    if (tocados[campo]) setErrores(validarPostulacion(siguiente));
  }

  function enviar(event) {
    event.preventDefault();
    if (enviando) return;
    const nuevos = validarPostulacion(form);
    setErrores(nuevos);
    setTocados(Object.fromEntries(Object.keys(FORM_INICIAL).map((k) => [k, true])));
    if (!esValido(nuevos)) {
      const primero = Object.keys(nuevos)[0];
      formRef.current?.querySelector(`#post-${primero}`)?.focus();
      return;
    }
    setEnviando(true);
    const resultado = onApply(
      {
        nombre: form.nombre.trim(),
        correo: form.correo.trim().toLowerCase(),
        telefono: form.telefono.trim(),
        ciudad: form.ciudad.trim(),
        experiencia: form.experiencia,
        disponibilidad: form.disponibilidad,
        enlace: form.enlace.trim(),
        motivacion: form.motivacion.trim()
      },
      vacante
    );
    setEnviando(false);
    if (!resultado.ok) {
      setErrorEnvio(resultado.error);
      return;
    }
    setCodigo(resultado.codigo);
  }

  if (codigo) {
    return (
      <div className="public-portal public-application-wrap">
        <PublicHeader volverA="/empleos" volverTexto="Volver al inicio" sinAcceso />
        <div className="public-application-card public-success-card" role="status">
          <div className="public-success-icon" aria-hidden="true">✓</div>
          <span className="public-kicker public-kicker-blue">POSTULACIÓN RECIBIDA</span>
          <h1>¡Gracias por postular!</h1>
          <p>
            Registramos tu postulación para <strong>{vacante?.titulo}</strong>. Te escribiremos a{" "}
            <strong>{form.correo.trim().toLowerCase()}</strong> si avanzas en el proceso.
          </p>
          <div className="apply-code">
            <span>Código de tu postulación</span>
            <strong>#{codigo}</strong>
          </div>
          <ol className="apply-next-steps">
            <li><b>1</b><span>Tu postulación ya está en nuestro sistema y fue asignada a un evaluador.</span></li>
            <li><b>2</b><span>El equipo revisará tus antecedentes.</span></li>
            <li><b>3</b><span>Si tu perfil calza, te contactaremos para coordinar la evaluación.</span></li>
          </ol>
          <Link className="btn btn-primary" to="/empleos/vacantes">Ver otras vacantes</Link>
        </div>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="public-portal public-application-wrap">
      <PublicHeader volverA="/empleos" volverTexto="Volver al inicio" sinAcceso />
      <div className="public-application-layout">
        <aside className="public-application-info">
          <span className="public-kicker public-kicker-blue">{vacante.area.toUpperCase()}</span>
          <h1>{vacante.titulo}</h1>
          <p>{vacante.descripcion}</p>
          <div className="public-facts">
            <div><small>Ubicación</small><strong>{vacante.ubicacion}</strong></div>
            <div><small>Modalidad</small><strong>{vacante.modalidad}</strong></div>
            <div><small>Jornada</small><strong>{vacante.jornada}</strong></div>
            <div><small>Contrato</small><strong>{vacante.tipoContrato}</strong></div>
            <div><small>Renta</small><strong>{vacante.salario || "A convenir"}</strong></div>
          </div>
          <a className="btn btn-primary public-jump-button" href="#formulario">Postular ahora ↓</a>
          <Lista titulo="Responsabilidades" texto={vacante.responsabilidades} />
          <Lista titulo="Requisitos" texto={vacante.requisitos} />
          <Lista titulo="Beneficios" texto={vacante.beneficios} />
        </aside>

        <section className="public-application-card" id="formulario" aria-labelledby="titulo-formulario">
          <span className="public-kicker public-kicker-blue">TOMA SOLO 2 MINUTOS</span>
          <h2 id="titulo-formulario">Completa tu postulación</h2>
          <p>Los campos marcados con * son obligatorios.</p>

          <form onSubmit={enviar} noValidate ref={formRef}>
            <fieldset className="apply-section">
              <legend><b>1</b> Tus datos de contacto</legend>
              <Campo id="post-nombre" label="Nombre completo" requerido error={errorDe("nombre")}>
                <input {...propsInput("nombre")} className={claseInput("nombre")} autoComplete="name" value={form.nombre} onChange={(e) => cambiar("nombre", e.target.value)} placeholder="Ej. Camila González" />
              </Campo>
              <div className="apply-row">
                <Campo id="post-correo" label="Correo electrónico" requerido error={errorDe("correo")}>
                  <input {...propsInput("correo")} className={claseInput("correo")} type="email" inputMode="email" autoComplete="email" value={form.correo} onChange={(e) => cambiar("correo", e.target.value)} placeholder="nombre@correo.com" />
                </Campo>
                <Campo id="post-telefono" label="Teléfono" requerido ayuda="Ej. +56 9 1234 5678" error={errorDe("telefono")}>
                  <input {...propsInput("telefono")} className={claseInput("telefono")} type="tel" inputMode="tel" autoComplete="tel" value={form.telefono} onChange={(e) => cambiar("telefono", e.target.value)} placeholder="+56 9 1234 5678" />
                </Campo>
              </div>
              <Campo id="post-ciudad" label="Ciudad o comuna" opcional>
                <input id="post-ciudad" className="form-control" autoComplete="address-level2" value={form.ciudad} onChange={(e) => cambiar("ciudad", e.target.value)} placeholder="Ej. Puerto Montt" />
              </Campo>
            </fieldset>

            <fieldset className="apply-section">
              <legend><b>2</b> Tu perfil profesional</legend>
              <div className="apply-row">
                <Campo id="post-experiencia" label="Experiencia en el área" requerido error={errorDe("experiencia")}>
                  <select {...propsInput("experiencia")} className={claseInput("experiencia", "form-select")} value={form.experiencia} onChange={(e) => cambiar("experiencia", e.target.value)}>
                    <option value="">Selecciona…</option>
                    {EXPERIENCIAS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </Campo>
                <Campo id="post-disponibilidad" label="Disponibilidad" requerido error={errorDe("disponibilidad")}>
                  <select {...propsInput("disponibilidad")} className={claseInput("disponibilidad", "form-select")} value={form.disponibilidad} onChange={(e) => cambiar("disponibilidad", e.target.value)}>
                    <option value="">Selecciona…</option>
                    {DISPONIBILIDADES.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </Campo>
              </div>
              <Campo id="post-enlace" label="LinkedIn o portafolio" opcional ayuda="Enlace completo, por ejemplo https://linkedin.com/in/tu-perfil" error={errorDe("enlace")}>
                <input {...propsInput("enlace")} className={claseInput("enlace")} type="url" inputMode="url" autoComplete="url" value={form.enlace} onChange={(e) => cambiar("enlace", e.target.value)} placeholder="https://" />
              </Campo>
              <Campo id="post-motivacion" label="¿Qué te motiva a postular?" opcional error={errorDe("motivacion")}>
                <textarea {...propsInput("motivacion")} className={claseInput("motivacion")} rows="4" maxLength={MAX_MOTIVACION} value={form.motivacion} onChange={(e) => cambiar("motivacion", e.target.value)} placeholder="Cuéntanos brevemente sobre tu interés en esta oportunidad." />
                <small className="apply-counter">{form.motivacion.length}/{MAX_MOTIVACION}</small>
              </Campo>
            </fieldset>

            <div className="apply-consent">
              <div className="form-check">
                <input {...propsInput("acepta")} className={claseInput("acepta", "form-check-input")} type="checkbox" checked={form.acepta} onChange={(e) => cambiar("acepta", e.target.checked)} />
                <label className="form-check-label" htmlFor="post-acepta">
                  Autorizo el uso de mis datos para gestionar mi participación en este proceso de selección. *
                </label>
              </div>
              {errorDe("acepta") && <div className="apply-error" id="post-acepta-error" role="alert">{errorDe("acepta")}</div>}
            </div>

            {errorEnvio && <div className="alert alert-danger" role="alert">{errorEnvio}</div>}
            <button className="btn btn-primary btn-lg w-100" type="submit" disabled={enviando}>
              {enviando ? "Enviando…" : <>Enviar postulación <span aria-hidden="true">→</span></>}
            </button>
          </form>
        </section>
      </div>
      <PublicFooter />
    </div>
  );
}

export default PublicApplicationPage;
