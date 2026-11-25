import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { api } from "../utils/api";

// Las marcas `cumple`, `parcial` y `no` que escribe la IA se muestran como insignias de color.
const marcas = {
  cumple: <span className="badge text-bg-success me-1">Cumple</span>,
  parcial: <span className="badge text-bg-warning me-1">Parcial</span>,
  no: <span className="badge text-bg-danger me-1">No cumple</span>
};

const componentes = {
  code: ({ children }) => marcas[children] ?? <code>{children}</code>,
  ul: ({ children }) => <ul className="list-unstyled ps-1">{children}</ul>
};

// Lee el PDF y lo devuelve en base64 (sin el prefijo "data:...").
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

function AsistenteIA({ cargoInicial = "" }) {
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

  // Separamos la respuesta en secciones usando los títulos "## ".
  const secciones = resultado.split(/^## /m).filter((s) => s.trim());
  const puntaje = Number(resultado.match(/(\d+)\s*\/\s*100/)?.[1]);

  return (
    <div className="content-card mb-4">
      <div className="card-body p-4 p-md-5">
        <p className="eyebrow">ASISTENTE IA</p>
        <h2>Analizar CV contra el cargo</h2>
        <p className="text-secondary">
          Sube el CV en PDF y la IA resume el perfil, compara con los requisitos y sugiere preguntas para la entrevista.
        </p>
        <div className="alert alert-warning" role="note">
          Para demostraciones y pruebas utiliza únicamente CV ficticios y sin datos personales reales.
          El documento se procesa mediante un proveedor externo de IA.
        </div>

        <label htmlFor="ia-cargo" className="form-label">Cargo y requisitos</label>
        <textarea id="ia-cargo" className="form-control mb-3" rows="5" value={cargo}
          onChange={(e) => setCargo(e.target.value)} />

        <label htmlFor="ia-cv" className="form-label">CV del candidato (PDF)</label>
        <input id="ia-cv" type="file" accept="application/pdf" className="form-control mb-3"
          onChange={elegirArchivo} />

        <button type="button" className="btn btn-primary"
          disabled={cargando || !archivo || !cargo.trim()} onClick={analizar}>
          {cargando ? "Analizando..." : "Analizar con IA"}
        </button>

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
