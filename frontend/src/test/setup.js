import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { initialCandidates, initialRequests } from "../data/initialData";
import { initialVacancies } from "../data/initialVacancies";

const state = vi.hoisted(() => ({ candidates: [], applications: [], vacancies: [], token: null }));
vi.mock("../utils/api", () => {
  const clone = (value) => JSON.parse(JSON.stringify(value));
  return ({
  setToken: (value) => { state.token = value || null; },
  getToken: () => state.token,
  api: {
    login: async (correo, password) => {
      const users = [
        { nombre: "Ana Torres", correo: "ana.torres@gmail.cl", password: "1234", rol: "Analista de Reclutamiento" },
        { nombre: "Carlos Muñoz", correo: "carlos.munoz@gmail.cl", password: "1234", rol: "Profesional Evaluador" },
        { nombre: "Patricia Vega", correo: "patricia.vega@gmail.cl", password: "1234", rol: "Profesional Evaluador" },
        { nombre: "Rodrigo Núñez", correo: "rodrigo.nunez@gmail.cl", password: "1234", rol: "Profesional Evaluador" }
      ];
      const user = users.find((u) => u.correo === correo && u.password === password);
      if (!user) throw new Error("Correo o contraseña incorrectos.");
      return { token: "test-jwt", usuario: { nombre: user.nombre, correo: user.correo, rol: user.rol } };
    },
    me: async () => ({ nombre: "Ana Torres", correo: "ana.torres@gmail.cl", rol: "Analista de Reclutamiento" }),
    candidates: async () => clone(state.candidates),
    evaluators: async () => ["Carlos Muñoz", "Patricia Vega", "Rodrigo Núñez"],
    applications: async () => clone(state.applications),
    vacancies: async () => clone(state.vacancies),
    publicVacancies: async () => clone(state.vacancies.filter((v) => v.estado === "Publicada")),
    createCandidate: async (data) => { const item = { ...data, id: Math.max(0, ...state.candidates.map((x) => x.id)) + 1 }; state.candidates.push(item); return clone(item); },
    updateCandidate: async (id, data) => { state.candidates = state.candidates.map((x) => x.id === id ? { ...data, id } : x); return clone(state.candidates.find((x) => x.id === id)); },
    createApplication: async (data) => { const c = state.candidates.find((x) => x.id === Number(data.candidatoId)); const item = { ...data, id: Math.max(0, ...state.applications.map((x) => x.id)) + 1, candidatoId: c.id, candidato: c.nombre, estado: "Pendiente" }; state.applications.unshift(item); return clone(item); },
    updateApplication: async (id, data) => { state.applications = state.applications.map((x) => x.id === id ? { ...x, ...data } : x); return clone(state.applications.find((x) => x.id === id)); },
    deleteApplication: async (id) => { state.applications = state.applications.filter((x) => x.id !== id); },
    createVacancy: async (data) => { const item = { ...data, id: Math.max(0, ...state.vacancies.map((x) => x.id)) + 1 }; state.vacancies.unshift(item); return clone(item); },
    updateVacancy: async (id, data) => { state.vacancies = state.vacancies.map((x) => x.id === id ? { ...data, id } : x); return clone(state.vacancies.find((x) => x.id === id)); },
    deleteVacancy: async (id) => { state.vacancies = state.vacancies.filter((x) => x.id !== id); },
    apply: async (data) => {
      const vacancyId = Number(data.vacanteId);
      let candidate = state.candidates.find((item) =>
        item.correo?.toLowerCase() === String(data.correo).toLowerCase()
      );

      if (!candidate) {
        candidate = {
          id: Math.max(0, ...state.candidates.map((item) => item.id || 0)) + 1,
          nombre: data.nombre,
          correo: data.correo,
          telefono: data.telefono,
          rut: data.rut,
          cargo: state.vacancies.find((item) => item.id === vacancyId)?.titulo || "",
          familia: state.vacancies.find((item) => item.id === vacancyId)?.area || ""
        };
        state.candidates.push(candidate);
      }

      const duplicada = state.applications.some((item) =>
        Number(item.candidatoId) === Number(candidate.id) && Number(item.vacanteId) === vacancyId
      );
      if (duplicada) {
        throw new Error("Ya recibimos una postulación para esta vacante con este correo electrónico.");
      }

      const vacancy = state.vacancies.find((item) => item.id === vacancyId);
      const application = {
        id: Math.max(0, ...state.applications.map((item) => item.id || 0)) + 1,
        candidatoId: candidate.id,
        candidato: candidate.nombre,
        cargo: vacancy?.titulo || "",
        familia: vacancy?.area || "",
        fecha: new Date().toISOString().slice(0, 10),
        estado: "Pendiente",
        responsable: "Carlos Muñoz",
        observaciones: `Postulación desde el portal público. ${data.motivacion || ""}`,
        vacanteId: vacancyId
      };
      state.applications.unshift(application);
      return { ok: true, applicationId: application.id };
    },
    analyze: async () => ({ resultado: "" }),
    uploadCv: async () => ({ id: 1 }),
    downloadCv: async () => new Blob()
  }
  });
});

beforeEach(() => {
  window.scrollTo = vi.fn();
  state.candidates = structuredClone(initialCandidates);
  state.applications = structuredClone(initialRequests);
  state.vacancies = structuredClone(initialVacancies);
  state.token = null;
});
afterEach(() => cleanup());
