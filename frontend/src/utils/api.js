const API_URL = import.meta.env.VITE_API_URL || "";

let token = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("aquaselect_token") : null;

export function setToken(value) { token = value || null; if (typeof sessionStorage !== "undefined") { if (token) sessionStorage.setItem("aquaselect_token", token); else sessionStorage.removeItem("aquaselect_token"); } }
export function getToken() { return token; }

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || `Error HTTP ${response.status}`);
  return data;
}

export const api = {
  login: (correo, password) => request("/api/auth/login", { method: "POST", body: JSON.stringify({ correo, password }) }),
  me: () => request("/api/auth/me"),
  candidates: () => request("/api/candidates"),
  evaluators: () => request("/api/users/evaluators"),
  createCandidate: (data) => request("/api/candidates", { method: "POST", body: JSON.stringify(data) }),
  updateCandidate: (id, data) => request(`/api/candidates/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCandidate: (id) => request(`/api/candidates/${id}`, { method: "DELETE" }),
  applications: () => request("/api/applications"),
  createApplication: (data) => request("/api/applications", { method: "POST", body: JSON.stringify(data) }),
  updateApplication: (id, data) => request(`/api/applications/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteApplication: (id) => request(`/api/applications/${id}`, { method: "DELETE" }),
  vacancies: () => request("/api/vacancies"),
  publicVacancies: () => request("/api/vacancies/public"),
  createVacancy: (data) => request("/api/vacancies", { method: "POST", body: JSON.stringify(data) }),
  updateVacancy: (id, data) => request(`/api/vacancies/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteVacancy: (id) => request(`/api/vacancies/${id}`, { method: "DELETE" }),
  apply: (data) => request("/api/public/applications", { method: "POST", body: JSON.stringify(data) }),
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
