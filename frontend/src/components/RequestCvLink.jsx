import { api } from "../utils/api";

async function descargarCv(cvId) {
  try {
    const blob = await api.downloadCv(cvId);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "curriculum.pdf";
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    window.alert(error.message);
  }
}

export default function RequestCvLink({ cvId }) {
  return cvId ? <button type="button" className="candidate-cv-link" onClick={() => descargarCv(cvId)}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 11.5 12 20.5a6 6 0 0 1-8.5-8.5l10-10a4 4 0 0 1 5.7 5.7l-10 10a2 2 0 0 1-2.8-2.8l9-9"/></svg> CV adjunto</button> : <span className="text-secondary">—</span>;
}
