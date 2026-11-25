import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { server } from "./mocks/server";
import App from "./App";
import { sesion } from "./api/http";

const renderApp = (ruta = "/") =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>
  );

async function entrar(correo = "ana.torres@gmail.cl") {
  await userEvent.type(screen.getByLabelText("Correo institucional"), correo);
  await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
  await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
}

describe("Sesión con el backend", () => {
  it("al recargar con un token válido recupera la sesión sin pedir login", async () => {
    sesion.guardar("mock.u1.recarga");
    renderApp("/");
    expect(await screen.findByRole("heading", { name: "Hola, Ana Torres" })).toBeInTheDocument();
  });

  it("si el token guardado ya no sirve, vuelve al login y lo descarta", async () => {
    sesion.guardar("token-que-ya-no-sirve");
    renderApp("/");
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
    expect(sesion.obtener()).toBeNull();
  });

  it("un evaluador entra con su rol traducido y no ve las pantallas del analista", async () => {
    renderApp("/login");
    await entrar("carlos.munoz@gmail.cl");
    expect(await screen.findByRole("heading", { name: "Hola, Carlos Muñoz" })).toBeInTheDocument();
    expect(screen.getAllByText("Profesional Evaluador").length).toBeGreaterThan(0);
    expect(screen.queryByRole("link", { name: /Candidatos/ })).not.toBeInTheDocument();
  });

  it("muestra un aviso y vuelve al login si el servidor rechaza el token a mitad de sesión", async () => {
    renderApp("/login");
    await entrar();
    await screen.findByRole("heading", { name: "Hola, Ana Torres" });
    // el servidor deja de reconocer el token (venció o fue revocado) y la app hace otra llamada
    server.use(http.get("/api/auth/me", () => HttpResponse.json({ error: "Token inválido o expirado." }, { status: 401 })));
    const { obtenerUsuarioActual } = await import("./api/auth");
    await obtenerUsuarioActual().catch(() => {});
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
    expect(await screen.findByText(/Tu sesión expiró/)).toBeInTheDocument();
  });

  it("si el servidor no responde, avisa que no hay conexión y no entra", async () => {
    server.use(http.post("/api/auth/login", () => HttpResponse.error()));
    renderApp("/login");
    await entrar();
    expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("bloquea el botón mientras espera la respuesta del servidor", async () => {
    server.use(http.post("/api/auth/login", async () => {
      await new Promise((r) => setTimeout(r, 150));
      return HttpResponse.json({ error: "Credenciales inválidas." }, { status: 401 });
    }));
    renderApp("/login");
    await entrar();
    expect(screen.getByRole("button", { name: "Ingresando..." })).toBeDisabled();
    expect(await screen.findByText(/Correo o contraseña incorrectos/)).toBeInTheDocument();
  });
});
