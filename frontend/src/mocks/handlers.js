// Backend simulado (MSW) con el MISMO contrato que el backend real. Sirve para desarrollar y probar
// sin servidor. Se activa en desarrollo con VITE_USE_MSW=true y siempre en las pruebas.
import { http, HttpResponse } from "msw";
import { initialVacancies } from "../data/initialVacancies";

export const USUARIOS_MOCK = [
  { id: "u1", nombre: "Ana Torres", correo: "ana.torres@gmail.cl", rol: "Analista de Reclutamiento" },
  { id: "u2", nombre: "Carlos Muñoz", correo: "carlos.munoz@gmail.cl", rol: "Profesional Evaluador" },
  { id: "u3", nombre: "Patricia Vega", correo: "patricia.vega@gmail.cl", rol: "Profesional Evaluador" },
  { id: "u4", nombre: "Rodrigo Núñez", correo: "rodrigo.nunez@gmail.cl", rol: "Profesional Evaluador" }
];
const PASSWORD_MOCK = "1234";
const revocados = new Set();

// Ofertas simuladas (se reinician entre pruebas con reiniciarMocks()).
let vacantesMock = [];
export function reiniciarMocks() {
  revocados.clear();
  vacantesMock = initialVacancies.map((v) => ({ ...v, cupos: v.cupos ?? 1, postulaciones: 0 }));
}
reiniciarMocks();

const tokenDe = (usuario) => `mock.${usuario.id}.${crypto.randomUUID()}`;
function usuarioDelToken(request) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer /, "");
  if (!token || revocados.has(token)) return null;
  const id = token.split(".")[1];
  return USUARIOS_MOCK.find((u) => u.id === id) ?? null;
}
const sinSesion = () => HttpResponse.json({ error: "Falta el token de autenticación." }, { status: 401 });

const ANALISTA_MOCK = "Analista de Reclutamiento";
const prohibido = () => HttpResponse.json({ error: "No tienes permiso para realizar esta acción." }, { status: 403 });
// Devuelve una respuesta de error si no hay sesión de analista; null si se puede continuar.
function exigirAnalista(request) {
  const usuario = usuarioDelToken(request);
  if (!usuario) return sinSesion();
  return usuario.rol === ANALISTA_MOCK ? null : prohibido();
}

export const handlers = [
  http.post("/api/auth/login", async ({ request }) => {
    const { correo, password } = await request.json().catch(() => ({}));
    if (typeof correo !== "string" || !correo.trim() || typeof password !== "string" || !password) {
      return HttpResponse.json({ error: "Ingresa tu correo y tu contraseña." }, { status: 400 });
    }
    const usuario = USUARIOS_MOCK.find((u) => u.correo === correo.trim().toLowerCase());
    if (!usuario || password !== PASSWORD_MOCK) {
      return HttpResponse.json({ error: "Credenciales inválidas." }, { status: 401 });
    }
    return HttpResponse.json({ token: tokenDe(usuario), tipo: "Bearer", expiraEn: "2h", usuario });
  }),

  http.get("/api/auth/me", ({ request }) => {
    const usuario = usuarioDelToken(request);
    return usuario ? HttpResponse.json({ usuario }) : sinSesion();
  }),

  http.post("/api/auth/logout", ({ request }) => {
    if (!usuarioDelToken(request)) return sinSesion();
    revocados.add((request.headers.get("authorization") || "").replace(/^Bearer /, ""));
    return new HttpResponse(null, { status: 204 });
  }),

  http.get("/api/vacancies/public", () =>
    HttpResponse.json(vacantesMock.filter((v) => v.estado === "Publicada"))
  ),

  http.get("/api/vacancies", ({ request }) => exigirAnalista(request) ?? HttpResponse.json(vacantesMock)),

  http.post("/api/vacancies", async ({ request }) => {
    const rechazo = exigirAnalista(request);
    if (rechazo) return rechazo;
    const datos = await request.json();
    const id = Math.max(0, ...vacantesMock.map((v) => v.id)) + 1;
    const nueva = { ...datos, id, postulaciones: 0, fechaPublicacion: new Date().toISOString().slice(0, 10) };
    vacantesMock = [...vacantesMock, nueva];
    return HttpResponse.json(nueva, { status: 201 });
  }),

  http.put("/api/vacancies/:id", async ({ request, params }) => {
    const rechazo = exigirAnalista(request);
    if (rechazo) return rechazo;
    const id = Number(params.id);
    const actual = vacantesMock.find((v) => v.id === id);
    if (!actual) return HttpResponse.json({ error: "Vacante no encontrada." }, { status: 404 });
    const actualizada = { ...actual, ...(await request.json()), id };
    vacantesMock = vacantesMock.map((v) => (v.id === id ? actualizada : v));
    return HttpResponse.json(actualizada);
  }),

  http.delete("/api/vacancies/:id", ({ request, params }) => {
    const rechazo = exigirAnalista(request);
    if (rechazo) return rechazo;
    const id = Number(params.id);
    if (!vacantesMock.some((v) => v.id === id)) {
      return HttpResponse.json({ error: "Vacante no encontrada." }, { status: 404 });
    }
    vacantesMock = vacantesMock.filter((v) => v.id !== id);
    return new HttpResponse(null, { status: 204 });
  })
];
