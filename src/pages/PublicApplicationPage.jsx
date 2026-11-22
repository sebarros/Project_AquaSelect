import { useState } from "react";
import { normalizarRut } from "../utils/rut";
import { Link, useNavigate, useParams } from "react-router-dom";

function PublicApplicationPage({ vacantes, onApply }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const vacante = vacantes.find((v) => v.id === Number(id) && v.estado === "Publicada");
  const [form, setForm] = useState({ nombre: "", correo: "", telefono: "", rut: "", motivacion: "" });
  const [cv, setCv] = useState(null);
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  if (!vacante) return <div className="public-portal public-application-wrap"><div className="public-application-card"><h1>Esta vacante ya no está disponible</h1><p>Puede que el proceso haya finalizado o que la publicación haya sido retirada.</p><Link className="btn btn-primary" to="/empleos">Volver a oportunidades</Link></div></div>;

  async function submit(event) {
    event.preventDefault();
    if (enviando) return;
    if (!form.nombre.trim() || !form.correo.trim() || !form.telefono.trim() || !form.rut.trim()) {
      setError("Completa tu nombre, correo, teléfono y RUT para continuar.");
      return;
    }
    const rutNormalizado = normalizarRut(form.rut);
    if (!rutNormalizado) {
      setError("Ingresa un RUT chileno válido, incluyendo su dígito verificador.");
      return;
    }
    if (!cv) {
      setError("Adjunta tu currículum en formato PDF para continuar.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    if (!cv.name.toLowerCase().endsWith(".pdf") || (cv.type && cv.type !== "application/pdf")) {
      setError("El archivo debe tener formato PDF.");
      return;
    }
    if (cv.size > 5 * 1024 * 1024) {
      setError("El CV no puede superar los 5 MB.");
      return;
    }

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
      setEnviado(true);
    } catch (error) {
      console.error("No se pudo completar la postulación:", error);
      setError("No se pudo enviar la postulación. Inténtalo nuevamente.");
    } finally {
      setEnviando(false);
    }
  }

  return <div className="public-portal public-application-wrap">
    <header className="public-nav"><div className="public-nav-inner"><Link to="/empleos" className="public-brand"><span className="public-brand-monogram">A</span><span><strong>AquaSelect</strong><small>Portal de oportunidades</small></span></Link><Link to="/empleos" className="public-back-link">← Volver a vacantes</Link></div></header>
    {enviado ? <div className="public-application-card public-success-card"><div className="public-success-icon">✓</div><span className="public-kicker public-kicker-blue">POSTULACIÓN RECIBIDA</span><h1>¡Gracias por postular!</h1><p>Tu postulación para <strong>{vacante.titulo}</strong> fue registrada correctamente. El equipo de reclutamiento podrá revisar tus antecedentes desde el sistema interno.</p><Link className="btn btn-primary" to="/empleos">Volver al portal</Link></div> : <div className="public-application-layout">
      <aside className="public-application-info"><span className="public-kicker">POSTULACIÓN</span><h1>{vacante.titulo}</h1><p>{vacante.descripcion}</p><div className="public-job-meta vertical"><span>⌖ {vacante.ubicacion}</span><span>◷ {vacante.modalidad}</span><span>▤ {vacante.jornada}</span><span>Contrato: {vacante.tipoContrato}</span><span>Renta: {vacante.salario || "A convenir"}</span></div><div className="public-detail-block"><h3>Responsabilidades</h3><p>{vacante.responsabilidades}</p></div><div className="public-detail-block"><h3>Requisitos</h3><p>{vacante.requisitos}</p></div>{vacante.beneficios && <div className="public-detail-block"><h3>Beneficios</h3><p>{vacante.beneficios}</p></div>}</aside>
      <section className="public-application-card"><span className="public-kicker public-kicker-blue">DA EL SIGUIENTE PASO</span><h2>Completa tus datos</h2><p>Cuéntanos cómo podemos contactarte. Los campos marcados con * son obligatorios.</p><form onSubmit={submit} noValidate>
        <label htmlFor="post-nombre">Nombre completo *</label><input id="post-nombre" className="form-control" autoComplete="name" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej. Camila González" />
        <label htmlFor="post-correo">Correo electrónico *</label><input id="post-correo" className="form-control" type="email" autoComplete="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} placeholder="nombre@correo.com" />
        <label htmlFor="post-telefono">Teléfono *</label><input id="post-telefono" className="form-control" type="tel" autoComplete="tel" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} placeholder="+56 9 1234 5678" />
        <label htmlFor="post-rut">RUT *</label><input id="post-rut" className="form-control" type="text" inputMode="text" autoComplete="off" maxLength={12} required value={form.rut} onChange={(e) => setForm({ ...form, rut: e.target.value.toUpperCase() })} placeholder="Ej. 12.345.678-5" aria-describedby="post-rut-ayuda" />
        <small id="post-rut-ayuda" className="public-field-help">Ingresa tu RUT con dígito verificador.</small>
        <label htmlFor="post-cv">Currículum vitae (PDF) *</label>
        <input id="post-cv" className="form-control public-file-input" type="file" accept=".pdf,application/pdf" required onChange={(e) => setCv(e.target.files?.[0] || null)} aria-describedby="post-cv-ayuda" />
        <small id="post-cv-ayuda" className="public-field-help">Formato PDF, tamaño máximo 5 MB. El archivo se adjuntará al correo de postulación.</small>
        {cv && <p className="public-file-selected">Archivo seleccionado: <strong>{cv.name}</strong></p>}
        <label htmlFor="post-motivacion">Cuéntanos brevemente sobre tu interés <span>(opcional)</span></label><textarea id="post-motivacion" className="form-control" rows="4" value={form.motivacion} onChange={(e) => setForm({ ...form, motivacion: e.target.value })} placeholder="¿Qué te motiva a postular a esta oportunidad?" />
        {error && <div className="alert alert-danger mt-3" role="alert">{error}</div>}
        <p className="public-privacy-note">Al enviar tu postulación, autorizas el uso de tus datos, RUT y currículum exclusivamente para gestionar tu participación en este proceso de selección.</p>
        <button className="btn btn-primary btn-lg w-100" type="submit" disabled={enviando}>{enviando ? "Enviando postulación..." : "Enviar postulación"} {!enviando && <span>→</span>}</button>
      </form></section>
    </div>}
    <footer className="public-footer"><strong>AquaSelect</strong><span>Tu información será tratada para fines de selección.</span><Link to="/empleos">Portal de empleos</Link></footer>
  </div>;
}
export default PublicApplicationPage;
