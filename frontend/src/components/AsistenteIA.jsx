import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { api } from "../utils/api";

 
const marcas = {
  cumple: <span className="badge text-bg-success me-1">Cumple</span>,
  parcial: <span className="badge text-bg-warning me-1">Parcial</span>,
  no: <span className="badge text-bg-danger me-1">No cumple</span>
};

const componentes = {
  code: ({ children }) => marcas[children] ?? <code>{children}</code>,
  ul: ({ children }) => <ul className="list-unstyled ps-1">{children}</ul>
};

 
const aBase64 = (archivo) =>
  new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result.split(",")[1]);
    lector.onerror = () => reject(new Error("No fue posible leer el PDF."));
    lector.readAsDataURL(archivo);
  });

const MAX_BYTES = 5 * 1024 * 1024;

function color(puntaje) {
  if (puntaje >= 70) return "success";
  if (puntaje >= 40) return "warning";
  return "danger";
}

function AsistenteIA({ cargoInicial = "", visualEvaluacion = false }) {
  const [guide, setGuide] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [interview, setInterview] = useState("");
  const [busyInterview, setBusyInterview] = useState(false);
  const [interviewError, setInterviewError] = useState("");
  const [cargo, setCargo] = useState(cargoInicial);
  const [archivo, setArchivo] = useState(null);
  const [resultado, setResultado] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  function elegirArchivo(event) {
    const elegido = event.target.files?.[0] || null;
    setError("");
    if (elegido && (!elegido.name.toLowerCase().endsWith(".pdf") || elegido.size > MAX_BYTES)) {
      setArchivo(null);
      setError("El CV debe ser un PDF de máximo 5 MB.");
      return;
    }
    setArchivo(elegido);
  }

  async function analizar() {
    setCargando(true);
    setResultado("");
    setError("");
    try {
      const pdf = await aBase64(archivo);
      const datos = await api.analyze({ cargo, pdf });
      setResultado(datos.resultado || "");
    } catch {
      setError("No se pudo conectar con el servidor. Comprueba que el backend Spring Boot esté iniciado.");
    }
    setCargando(false);
  }

  function chooseInterview(file, extension, setter) {
    setInterview(""); setInterviewError("");
    if (!file || !file.name.toLowerCase().endsWith(extension) || !file.size || file.size > MAX_BYTES) {
      setter(null); setInterviewError(`Selecciona un archivo ${extension} válido de máximo 5 MB.`); return;
    }
    setter(file);
  }
  async function analyzeInterview() {
    setBusyInterview(true); setInterviewError(""); setInterview("");
    try {
      const result = await api.analyzeInterview({guide: await aBase64(guide), transcript: await aBase64(transcript)});
      setInterview(result.resultado || "");
    } catch (e) { setInterviewError(e.message || "No se pudo analizar la entrevista."); }
    finally { setBusyInterview(false); }
  }
  const interviewRows = interview.split(/\r?\n/).filter(line => line.trim().startsWith("|")).map(line => line.trim().replace(/^\||\|$/g, "").split("|").map(cell => cell.trim())).filter(row => row.length === 3 && !row.every(cell => /^[: -]+$/.test(cell))).slice(1);
  async function copyInterview() {
    try { await navigator.clipboard.writeText([ ["Criterio o pregunta", "Evidencia de la respuesta", "Información por aclarar"], ...interviewRows].map(row => row.map(cell => /^[=+@-]/.test(cell) ? "'" + cell : cell).join("\t")).join("\n")); }
    catch { setInterviewError("No se pudo copiar la tabla."); }
  }

   
  const secciones = resultado.split(/^## /m).filter((s) => s.trim());
  const puntaje = Number(resultado.match(/(\d+)\s*\/\s*100/)?.[1]);

  return (
    <div className={`content-card mb-4${visualEvaluacion ? " evaluation-ai" : ""}`}>
      <div className="card-body p-4 p-md-5">
        {visualEvaluacion ? <>
          <div className="evaluation-ai-heading"><h2>Asistente IA para Síntesis de Entrevista</h2><p className="text-secondary">Sube el CV en PDF para analizar el perfil y compararlo con los requisitos del cargo.</p></div>
          <details className="evaluation-ai-context evaluation-ai-accordion">
            <summary><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1" fill="#f8fafc"/></svg><span>Cargo y requisitos del perfil (contexto para la IA)</span><svg className="evaluation-ai-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
            <div className="evaluation-ai-context-body"><textarea aria-label="Cargo y requisitos" id="ia-cargo" className="form-control" rows="5" value={cargo} onChange={(e) => setCargo(e.target.value)} /></div>
          </details>
          <div className="evaluation-ai-documents">
            <div><label htmlFor="ia-cv" className="evaluation-preview-label">1. CV del candidato <small>(.pdf)</small></label><div className="evaluation-ai-upload" onDragEnter={e => { if (Array.from(e.dataTransfer.types).includes("Files")) e.currentTarget.classList.add("is-file-dragging"); }} onDragOver={e => { if (Array.from(e.dataTransfer.types).includes("Files")) e.currentTarget.classList.add("is-file-dragging"); }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.classList.remove("is-file-dragging"); }} onDrop={e => e.currentTarget.classList.remove("is-file-dragging")}><label htmlFor="ia-cv" className="evaluation-ai-file"><span>PDF</span><strong>{archivo ? archivo.name : "Seleccionar CV en PDF"}</strong><small>Máximo 5 MB</small></label><input id="ia-cv" type="file" accept="application/pdf" className="form-control" onChange={elegirArchivo} /></div></div>
            {[["2. Pauta de entrevista con notas", ".docx", "DOCX", guide, setGuide], ["3. Transcripción de la entrevista", ".txt", "TXT", transcript, setTranscript]].map(([title, ext, type, file, setter]) => <div key={type}>
              <label className="evaluation-preview-label" htmlFor={`interview-${type}`}>{title} <small>({ext})</small></label>
              <div className="evaluation-preview-drop interview-drop" onDragEnter={e => { if (Array.from(e.dataTransfer.types).includes("Files")) e.currentTarget.classList.add("is-file-dragging"); }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.classList.remove("is-file-dragging"); }} onDragOver={e => { e.preventDefault(); if (Array.from(e.dataTransfer.types).includes("Files")) e.currentTarget.classList.add("is-file-dragging"); }} onDrop={e => {e.currentTarget.classList.remove("is-file-dragging"); e.preventDefault(); if (!busyInterview) chooseInterview(e.dataTransfer.files[0], ext, setter);}}>
                <span className={`evaluation-file-icon ${type.toLowerCase()}`}>{type}</span>
                {file ? <><strong>{file.name}</strong><small>{Math.ceil(file.size / 1024)} KB · Listo</small><button type="button" className="btn btn-sm btn-outline-secondary" disabled={busyInterview} onClick={() => {setter(null); setInterview("");}}>Eliminar</button></> : <><label htmlFor={`interview-${type}`} className="interview-select">Arrastra el archivo o haz clic</label><small>Máximo 5 MB</small></>}
                <input key={file ? file.name : "empty"} id={`interview-${type}`} type="file" accept={ext} disabled={busyInterview} className="visually-hidden" onChange={e => chooseInterview(e.target.files[0], ext, setter)}/>
              </div></div>)}
          </div>
        </> : <>
        <div className="evaluation-ai-heading"><p className="eyebrow">ASISTENTE IA</p>
        <h2>Analizar CV contra el cargo</h2>
        <p className="text-secondary">
          Sube el CV en PDF y la IA resume el perfil, compara con los requisitos y sugiere preguntas para la entrevista.
        </p>
        </div>
        <div className="alert alert-warning" role="note">
          Para demostraciones y pruebas utiliza únicamente CV ficticios y sin datos personales reales.
          El documento se procesa mediante un proveedor externo de IA.
        </div>

        <div className="evaluation-ai-context"><label htmlFor="ia-cargo" className="form-label">Cargo y requisitos</label>
        <textarea id="ia-cargo" className="form-control mb-3" rows="5" value={cargo}
          onChange={(e) => setCargo(e.target.value)} /></div>

        <label htmlFor="ia-cv" className="form-label">CV del candidato (PDF)</label>
        <div className="evaluation-ai-upload">
        <input id="ia-cv" type="file" accept="application/pdf" className="form-control mb-3"
          onChange={elegirArchivo} /></div>

        </>}

        <div className={`evaluation-ai-actions${visualEvaluacion ? " evaluation-analysis-buttons" : ""}`}>{visualEvaluacion && <p className="evaluation-preview-note">El CV se analiza por separado. La pauta y la transcripción se analizan conjuntamente mediante un proveedor externo de IA.</p>}<button type="button" className="btn btn-primary"
          disabled={cargando || !archivo || !cargo.trim()} onClick={analizar}>
          {cargando ? "Analizando..." : visualEvaluacion ? "Analizar CV con IA" : "Analizar con IA"}
        </button>
        {visualEvaluacion && <button type="button" className="btn btn-primary" disabled={!guide || !transcript || busyInterview} onClick={analyzeInterview}>{busyInterview ? "Analizando entrevista..." : interview ? "Volver a procesar con IA" : "Analizar entrevista con IA"}</button>}</div>

        {visualEvaluacion && <>
        {interviewError && <div className="alert alert-danger" role="alert">{interviewError}</div>}
        {interview && <section className="interview-results"><div className="interview-results-head"><div><p className="text-success fw-bold mb-1">SÍNTESIS GENERADA</p><h3 className="h5">Evidencia de la entrevista</h3></div>{interviewRows.length > 0 && <button type="button" className="btn btn-success" onClick={copyInterview}>Copiar tabla para Excel</button>}</div>
        {interviewRows.length ? <div className="table-responsive"><table className="table"><thead><tr><th>Criterio o pregunta</th><th>Evidencia de la respuesta</th><th>Información por aclarar</th></tr></thead><tbody>{interviewRows.map((row,i) => <tr key={i}>{row.map((cell,j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div> : <ReactMarkdown>{interview}</ReactMarkdown>}
        <p className="small text-muted">Síntesis temporal. Verifica las citas con los documentos originales.</p></section>}</>}

        {error && <div className="alert alert-danger mt-3 mb-0" role="alert">{error}</div>}

        {secciones.map((seccion, i) => {
          const lineas = seccion.split("\n");
          const titulo = lineas[0].trim();
          let contenido = lineas.slice(1).join("\n");
          const esPuntaje = titulo.includes("Puntaje") && puntaje >= 0;
          if (esPuntaje) contenido = contenido.replace(/\**\d+\s*\/\s*100\**/, "");

          return (
            <section key={i} className="mt-4">
              <h3 className="h5 fw-bold">{titulo}</h3>
              {esPuntaje && (
                <>
                  <div className={`display-6 fw-bold text-${color(puntaje)}`}>{puntaje}/100</div>
                  <div className="progress mb-3" style={{ height: 10 }}>
                    <div className={`progress-bar bg-${color(puntaje)}`} style={{ width: `${puntaje}%` }} />
                  </div>
                </>
              )}
              <ReactMarkdown components={componentes}>{contenido}</ReactMarkdown>
            </section>
          );
        })}

        {resultado && (
          <p className="small text-muted mt-3 mb-0">
            Generado por IA como apoyo. La decisión final es del evaluador.
          </p>
        )}
      </div>
    </div>
  );
}

export default AsistenteIA;
