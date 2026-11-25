import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// La capa API se simula globalmente en src/test/setup.js; aquí se prueba la implementación real.
vi.unmock("./api");
import { api, getToken, setToken } from "./api";

const respuestaJson = (cuerpo = {}, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });

describe("api: endpoints REST", () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => respuestaJson({ ok: true }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setToken(null);
  });

  const casos = [
    ["login", () => api.login("a@b.cl", "1234"), "POST", "/api/auth/login", { correo: "a@b.cl", password: "1234" }],
    ["me", () => api.me(), undefined, "/api/auth/me"],
    ["candidates", () => api.candidates(), undefined, "/api/candidates"],
    ["evaluators", () => api.evaluators(), undefined, "/api/users/evaluators"],
    ["createCandidate", () => api.createCandidate({ nombre: "Ana" }), "POST", "/api/candidates", { nombre: "Ana" }],
    ["updateCandidate", () => api.updateCandidate(3, { nombre: "Ana" }), "PUT", "/api/candidates/3", { nombre: "Ana" }],
    ["deleteCandidate", () => api.deleteCandidate(3), "DELETE", "/api/candidates/3"],
    ["applications", () => api.applications(), undefined, "/api/applications"],
    ["createApplication", () => api.createApplication({ candidatoId: 1 }), "POST", "/api/applications", { candidatoId: 1 }],
    ["updateApplication", () => api.updateApplication(2, { estado: "Finalizada" }), "PUT", "/api/applications/2", { estado: "Finalizada" }],
    ["deleteApplication", () => api.deleteApplication(2), "DELETE", "/api/applications/2"],
    ["vacancies", () => api.vacancies(), undefined, "/api/vacancies"],
    ["publicVacancies", () => api.publicVacancies(), undefined, "/api/vacancies/public"],
    ["createVacancy", () => api.createVacancy({ titulo: "QA" }), "POST", "/api/vacancies", { titulo: "QA" }],
    ["updateVacancy", () => api.updateVacancy(9, { titulo: "QA" }), "PUT", "/api/vacancies/9", { titulo: "QA" }],
    ["deleteVacancy", () => api.deleteVacancy(9), "DELETE", "/api/vacancies/9"],
    ["apply", () => api.apply({ correo: "x@y.cl" }), "POST", "/api/public/applications", { correo: "x@y.cl" }],
    ["analyze", () => api.analyze({ cargo: "Dev", pdf: "AAA" }), "POST", "/api/ai/analyze", { cargo: "Dev", pdf: "AAA" }]
  ];

  it.each(casos)("%s llama al endpoint correcto", async (_nombre, llamar, metodo, ruta, cuerpo) => {
    await llamar();
    const [url, opciones] = fetchMock.mock.calls[0];
    expect(url).toBe(ruta);
    expect(opciones.method).toBe(metodo);
    if (cuerpo) {
      expect(JSON.parse(opciones.body)).toEqual(cuerpo);
      expect(opciones.headers.get("Content-Type")).toBe("application/json");
    } else {
      expect(opciones.body).toBeUndefined();
    }
  });

  it("no envía Authorization sin sesión y lo envía cuando hay token", async () => {
    await api.me();
    expect(fetchMock.mock.calls[0][1].headers.has("Authorization")).toBe(false);

    setToken("abc");
    expect(getToken()).toBe("abc");
    await api.me();
    expect(fetchMock.mock.calls[1][1].headers.get("Authorization")).toBe("Bearer abc");

    setToken(null);
    expect(getToken()).toBeNull();
    expect(sessionStorage.getItem("aquaselect_token")).toBeNull();
  });

  it("persiste el token en sessionStorage", () => {
    setToken("persistido");
    expect(sessionStorage.getItem("aquaselect_token")).toBe("persistido");
  });

  it("usa el mensaje, el campo error o el código HTTP cuando falla", async () => {
    fetchMock
      .mockResolvedValueOnce(respuestaJson({ error: "Detalle del error" }, 400))
      .mockResolvedValueOnce(new Response("no es json", { status: 500 }));
    await expect(api.me()).rejects.toThrow("Detalle del error");
    await expect(api.me()).rejects.toThrow("Error HTTP 500");
  });

  it("uploadCv envía FormData con y sin solicitud asociada", async () => {
    const archivo = new File(["pdf"], "cv.pdf", { type: "application/pdf" });

    await api.uploadCv(4, 7, archivo);
    const conSolicitud = fetchMock.mock.calls[0][1].body;
    expect(conSolicitud.get("candidateId")).toBe("4");
    expect(conSolicitud.get("applicationId")).toBe("7");
    expect(conSolicitud.get("file").name).toBe("cv.pdf");

    await api.uploadCv(4, null, archivo);
    const sinSolicitud = fetchMock.mock.calls[1][1].body;
    expect(sinSolicitud.has("applicationId")).toBe(false);
  });

  it("cvUrl arma la URL de descarga", () => {
    expect(api.cvUrl(12)).toMatch(/\/api\/cvs\/12$/);
  });

  it("downloadCv envía el token cuando existe", async () => {
    setToken("tok");
    fetchMock.mockResolvedValueOnce(new Response("pdf", { status: 200 }));
    await api.downloadCv(5);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/cvs\/5$/);
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ Authorization: "Bearer tok" });
  });
});
