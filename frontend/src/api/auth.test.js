import { describe, it, expect } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { sesion } from "./http";
import { cerrarSesionApi, iniciarSesionApi, obtenerUsuarioActual } from "./auth";
import { ANALISTA, EVALUADOR } from "../data/roles";

describe("API de autenticación", () => {
  it("inicia sesión, guarda el token y traduce el rol a la interfaz", async () => {
    const usuario = await iniciarSesionApi("  ana.torres@gmail.cl ", "1234");
    expect(usuario).toEqual({ nombre: "Ana Torres", correo: "ana.torres@gmail.cl", rol: ANALISTA });
    expect(sesion.obtener()).toMatch(/^mock\./);
    expect((await iniciarSesionApi("carlos.munoz@gmail.cl", "1234")).rol).toBe(EVALUADOR);
  });

  it("rechaza credenciales inválidas sin guardar token", async () => {
    await expect(iniciarSesionApi("ana.torres@gmail.cl", "mala")).rejects.toMatchObject({ status: 401 });
    expect(sesion.obtener()).toBeNull();
  });

  it("recupera al usuario de la sesión guardada", async () => {
    await iniciarSesionApi("patricia.vega@gmail.cl", "1234");
    expect(await obtenerUsuarioActual()).toMatchObject({ nombre: "Patricia Vega", rol: EVALUADOR });
  });

  it("mantiene el rol tal cual si el servidor envía uno desconocido", async () => {
    server.use(http.get("/api/auth/me", () =>
      HttpResponse.json({ usuario: { nombre: "X", correo: "x@x.cl", rol: "auditor" } })
    ));
    sesion.guardar("t");
    expect((await obtenerUsuarioActual()).rol).toBe("auditor");
  });

  it("cierra la sesión: avisa al servidor y descarta el token", async () => {
    await iniciarSesionApi("ana.torres@gmail.cl", "1234");
    const token = sesion.obtener();
    await cerrarSesionApi();
    expect(sesion.obtener()).toBeNull();
    // el token ya no sirve en el servidor simulado
    sesion.guardar(token);
    await expect(obtenerUsuarioActual()).rejects.toMatchObject({ status: 401 });
  });

  it("descarta el token aunque el servidor no responda al cerrar sesión", async () => {
    server.use(http.post("/api/auth/logout", () => HttpResponse.error()));
    sesion.guardar("t");
    await cerrarSesionApi();
    expect(sesion.obtener()).toBeNull();
  });
});
