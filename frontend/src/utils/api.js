const API_URL = import.meta.env.VITE_API_URL || "";

let token = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("aquaselect_token") : null;

const pendingReads = new Map();

export function setToken(value) { pendingReads.clear(); token = value || null; if (typeof sessionStorage !== "undefined") { if (token) sessionStorage.setItem("aquaselect_token", token); else sessionStorage.removeItem("aquaselect_token"); } }
export function getToken() { return token; }

function request(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  if (method !== "GET") {
    pendingReads.clear();
    return executeRequest(path, options).finally(() => pendingReads.clear());
  }
  if (Object.keys(options).length) return executeRequest(path, options);
  const key = JSON.stringify([token, path]);
  if (pendingReads.has(key)) return pendingReads.get(key);
  const pending = executeRequest(path, options).finally(() => {
    if (pendingReads.get(key) === pending) pendingReads.delete(key);
  });
  pendingReads.set(key, pending);
  return pending;
}

async function executeRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.detail || data.error || (response.status === 401 ? "Sesión expirada o inválida. Vuelve a iniciar sesión." : response.status === 403 ? "Acceso denegado: verifica que la solicitud esté asignada a tu cuenta de evaluador." : `Error HTTP ${response.status}`));
  return data;
}

export const api = {
  login: (correo, password) => request("/api/auth/login", { method: "POST", body: JSON.stringify({ correo, password }) }),
  me: () => request("/api/auth/me"),
  candidates: () => request("/api/candidates"),
  evaluators: () => request("/api/users/evaluators"),
  createCandidate: (data) => request("/api/candidates", { method: "POST", body: JSON.stringify(data) }),
  createCandidateWithCv: (data, file) => {
    const body = new FormData();
    body.append("candidate", new Blob([JSON.stringify(data)], { type: "application/json" }));
    body.append("file", file);
    return request("/api/candidates", { method: "POST", body });
  },
  updateCandidate: (id, data) => request(`/api/candidates/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCandidate: (id) => request(`/api/candidates/${id}`, { method: "DELETE" }),
  applications: () => request("/api/applications"),
  createApplication: (data) => request("/api/applications", { method: "POST", body: JSON.stringify(data) }),
  updateApplication: (id, data) => request(`/api/applications/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  saveInterview: (id, entrevistaFecha) => request(`/api/applications/${id}/interview`, {method:"PUT", body:JSON.stringify({entrevistaFecha})}),
  saveEvaluation: (id, data, pauta, informe) => {
    const body = new FormData();
    body.append("evaluation", new Blob([JSON.stringify(data)], {type:"application/json"}));
    if (pauta) body.append("pauta", pauta);
    if (informe) body.append("informe", informe);
    return request(`/api/applications/${id}/evaluation`, {method:"PUT", body});
  },
  downloadEvaluation: async (id, kind) => {
    const response = await fetch(`${API_URL}/api/applications/${id}/documents/${kind}`, {headers: token ? {Authorization:`Bearer ${token}`} : {}});
    if (!response.ok) throw new Error("No fue posible descargar el documento.");
    const filename = response.headers.get("Content-Disposition")?.match(/filename="([^" ]+)"/)?.[1];
    return {blob:await response.blob(), filename:filename || kind};
  },
  deleteApplication: (id) => request(`/api/applications/${id}`, { method: "DELETE" }),
  vacancies: () => request("/api/vacancies"),
  publicVacancies: () => request("/api/vacancies/public"),
  createVacancy: (data) => request("/api/vacancies", { method: "POST", body: JSON.stringify(data) }),
  updateVacancy: (id, data) => request(`/api/vacancies/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteVacancy: (id) => request(`/api/vacancies/${id}`, { method: "DELETE" }),
  apply: (data) => request("/api/public/applications", { method: "POST", body: JSON.stringify(data) }),
  analyzeInterview: (data) => request("/api/ai/interview", { method: "POST", body: JSON.stringify(data) }),
  analyze: (data) => request("/api/ai/analyze", { method: "POST", body: JSON.stringify(data) }),
  uploadCv: async (candidateId, applicationId, file) => {
    const body = new FormData();
    body.append("candidateId", candidateId);
    if (applicationId) body.append("applicationId", applicationId);
    body.append("file", file);
    return request("/api/cvs", { method: "POST", body });
  },
  cvUrl: (id) => `${API_URL}/api/cvs/${id}`,
  downloadCv: async (id) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await fetch(`${API_URL}/api/cvs/${id}`, { headers });
    if (!response.ok) throw new Error("No fue posible recuperar el CV.");
    return response.blob();
  }
};
