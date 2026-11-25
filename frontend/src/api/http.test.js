import { describe, it, expect, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { api, ApiError, configurarAlExpirar, sesion } from "./http";

describe("sesion (token en sessionStorage)", () => {
  it("guarda, lee y borra el token", () => {
    expect(sesion.obtener()).toBeNull();
    sesion.guardar("abc");
    expect(sesion.obtener()).toBe("abc");
    sesion.borrar();
    expect(sesion.obtener()).toBeNull();
  });

  it("no falla si el navegador bloquea el almacenamiento", () => {
    const original = Storage.prototype.getItem;
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("bloqueado"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("bloqueado"); });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => { throw new Error("bloqueado"); });
    expect(sesion.obtener()).toBeNull();
    expect(() => sesion.guardar("x")).not.toThrow();
    expect(() => sesion.borrar()).not.toThrow();
    vi.restoreAllMocks();
    expect(Storage.prototype.getItem).toBe(original);
  });
});

describe("api()", () => {
  it("envía el token como Bearer cuando hay sesión", async () => {
    let cabecera;
    server.use(http.get("/api/prueba", ({ request }) => {
      cabecera = request.headers.get("authorization");
      return HttpResponse.json({ ok: true });
    }));
    sesion.guardar("token-123");
    expect(await api("/api/prueba")).toEqual({ ok: true });
    expect(cabecera).toBe("Bearer token-123");
  });

  it("no envía el token si auth es false", async () => {
    let cabecera = "pendiente";
    server.use(http.get("/api/publica", ({ request }) => {
      cabecera = request.headers.get("authorization");
      return HttpResponse.json({});
    }));
    sesion.guardar("token-123");
    await api("/api/publica", { auth: false });
    expect(cabecera).toBeNull();
  });

  it("envía el cuerpo como JSON", async () => {
    let recibido;
    server.use(http.post("/api/datos", async ({ request }) => {
      recibido = { tipo: request.headers.get("content-type"), cuerpo: await request.json() };
      return HttpResponse.json({}, { status: 201 });
    }));
    await api("/api/datos", { metodo: "POST", json: { nombre: "Ana" } });
    expect(recibido.tipo).toContain("application/json");
    expect(recibido.cuerpo).toEqual({ nombre: "Ana" });
  });

  it("envía FormData sin fijar el Content-Type a mano (lo agrega el navegador con el boundary)", async () => {
    let tipo;
    server.use(http.post("/api/archivo", async ({ request }) => {
      tipo = request.headers.get("content-type");
      const formulario = await request.formData();
      return HttpResponse.json({ nombre: formulario.get("nombre") });
    }));
    const formData = new FormData();
    formData.append("nombre", "Laura");
    const respuesta = await api("/api/archivo", { metodo: "POST", formData });
    expect(tipo).toContain("multipart/form-data");
    expect(respuesta.nombre).toBe("Laura");
  });

  it("devuelve null en una respuesta 204", async () => {
    server.use(http.post("/api/vacio", () => new HttpResponse(null, { status: 204 })));
    expect(await api("/api/vacio", { metodo: "POST" })).toBeNull();
  });

  it("puede descargar archivos como blob", async () => {
    server.use(http.get("/api/descarga", () => new HttpResponse("%PDF-1.4", { headers: { "Content-Type": "application/pdf" } })));
    const blob = await api("/api/descarga", { tipo: "blob" });
    expect(blob.size).toBe(8);
    expect(blob.type).toBe("application/pdf");
  });

  it("convierte un error del servidor en ApiError con su mensaje", async () => {
    server.use(http.get("/api/falla", () => HttpResponse.json({ error: "Dato inválido." }, { status: 400 })));
    const error = await api("/api/falla").catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.message).toBe("Dato inválido.");
  });

  it("usa un mensaje por defecto si la respuesta de error no trae JSON", async () => {
    server.use(http.get("/api/403", () => new HttpResponse("prohibido", { status: 403 })));
    server.use(http.get("/api/418", () => new HttpResponse("té", { status: 418 })));
    expect((await api("/api/403").catch((e) => e)).message).toMatch(/no tienes permiso/i);
    expect((await api("/api/418").catch((e) => e)).message).toMatch(/error inesperado/i);
  });

  it("informa cuando no hay conexión con el servidor (status 0)", async () => {
    server.use(http.get("/api/caido", () => HttpResponse.error()));
    const error = await api("/api/caido").catch((e) => e);
    expect(error.status).toBe(0);
    expect(error.message).toMatch(/no se pudo conectar/i);
  });

  it("ante un 401 con sesión, borra el token y avisa que expiró", async () => {
    const alExpirar = vi.fn();
    configurarAlExpirar(alExpirar);
    server.use(http.get("/api/privada", () => HttpResponse.json({ error: "Token inválido o expirado." }, { status: 401 })));
    sesion.guardar("vencido");
    await expect(api("/api/privada")).rejects.toMatchObject({ status: 401 });
    expect(sesion.obtener()).toBeNull();
    expect(alExpirar).toHaveBeenCalledTimes(1);
    configurarAlExpirar(null);
  });

  it("un 401 sin sesión (por ejemplo, credenciales malas) no dispara el cierre de sesión", async () => {
    const alExpirar = vi.fn();
    configurarAlExpirar(alExpirar);
    server.use(http.post("/api/login-falso", () => HttpResponse.json({ error: "Credenciales inválidas." }, { status: 401 })));
    await expect(api("/api/login-falso", { metodo: "POST", json: {}, auth: false })).rejects.toMatchObject({ status: 401 });
    expect(alExpirar).not.toHaveBeenCalled();
    configurarAlExpirar(null);
  });
});
