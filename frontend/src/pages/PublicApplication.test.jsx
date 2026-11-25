import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { initialVacancies } from "../data/initialVacancies";
import { CARGOS } from "../data/cargos";

const renderApp = (ruta) =>
    render(
        <MemoryRouter initialEntries={[ruta]}>
          <App />
        </MemoryRouter>
    );

// RUT con dígito verificador válido.
const RUT_VALIDO = "12.345.678-5";

const crearCv = () => new File(["%PDF-1.4 cv de prueba"], "cv.pdf", { type: "application/pdf" });

async function completar({ correo = "nuevo.postulante@correo.com" } = {}) {
  await userEvent.type(await screen.findByLabelText(/Nombre completo/), "Paula Nueva");
  await userEvent.type(screen.getByLabelText(/Correo electrónico/), correo);
  await userEvent.type(screen.getByLabelText(/Teléfono/), "+56 9 1234 5678");
  await userEvent.type(screen.getByLabelText(/RUT/), RUT_VALIDO);
  await userEvent.upload(document.getElementById("post-cv"), crearCv());
}

// La capa API se simula en src/test/setup.js para probar el flujo sin depender del backend.
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({}) })));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Vacantes iniciales", () => {
  it("incluye los 10 cargos solicitados, todos publicados", () => {
    expect(initialVacancies.map((v) => v.titulo).sort()).toEqual([...CARGOS].sort());
    expect(initialVacancies.every((v) => v.estado === "Publicada")).toBe(true);
  });
});

describe("Portal de empleos", () => {
  it("los botones de la bienvenida llevan al listado de vacantes", async () => {
    renderApp("/empleos");
    const botones = screen.getAllByRole("link", { name: /Explorar oportunidades/ });
    botones.forEach((boton) => expect(boton).toHaveAttribute("href", "/oportunidades"));
    await userEvent.click(botones[0]);
    expect(screen.getByRole("heading", { name: "Oportunidades abiertas" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Explorar oportunidades/ })).not.toBeInTheDocument();
  });

  it("muestra todas las vacantes y permite filtrar por texto", async () => {
    renderApp("/oportunidades");
    expect(await screen.findAllByRole("link", { name: /Ver detalle y postular/ })).toHaveLength(10);
    await userEvent.type(screen.getByLabelText("Buscar vacantes"), "contable");
    expect(await screen.findAllByRole("link", { name: /Ver detalle y postular/ })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Analista Contable" })).toBeInTheDocument();
  });

  it("el login tiene un acceso visible al portal de empleos", () => {
    renderApp("/login");
    expect(screen.getByRole("link", { name: /portal de empleos/i })).toHaveAttribute("href", "/empleos");
  });
});

describe("Postulación pública", () => {
  it("valida los campos obligatorios y no envía", async () => {
    renderApp("/postular/1");
    await userEvent.click(await screen.findByRole("button", { name: /Enviar postulación/ }));
    expect(screen.getByText("Por favor ingresa tu nombre completo.")).toBeInTheDocument();
    expect(screen.getByText("Ingresa tu correo electrónico.")).toBeInTheDocument();
    expect(screen.getByText("Ingresa tu teléfono de contacto.")).toBeInTheDocument();
    expect(screen.getByText("Ingresa tu RUT.")).toBeInTheDocument();
    expect(screen.getByText("Adjunta tu currículum en formato PDF para continuar.")).toBeInTheDocument();
    expect(screen.queryByText("¡Gracias por postular!")).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("al postular, aparece en el sistema con evaluador asignado automáticamente", async () => {
    renderApp("/postular/4");
    await completar();
    await userEvent.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(await screen.findByText("¡Gracias por postular!")).toBeInTheDocument();
    expect(screen.queryByText("No se pudo enviar la postulación. Inténtalo nuevamente.")).not.toBeInTheDocument();

    expect(screen.queryByRole("link", { name: "Acceso equipo" })).not.toBeInTheDocument();
    // Hay dos accesos a las vacantes (menú y tarjeta de éxito): ambos llevan al mismo listado.
    await userEvent.click(screen.getAllByRole("link", { name: /Volver a vacantes/ })[0]);
    await userEvent.click(screen.getByRole("link", { name: "Acceso interno" }));
    await userEvent.type(screen.getByLabelText("Correo institucional"), "ana.torres@gmail.cl");
    await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
    await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
    await userEvent.click(await screen.findByRole("link", { name: "Solicitudes" }));
    await screen.findByText("Paula Nueva");

    const fila = screen.getByText("Paula Nueva").closest("tr");
    expect(within(fila).getByText("Ingeniero de Soporte TI")).toBeInTheDocument();
    expect(within(fila).getByText("Pendiente")).toBeInTheDocument();
    expect(within(fila).getByText(/Carlos Muñoz|Patricia Vega|Rodrigo Núñez/)).toBeInTheDocument();
  });

  it("rechaza una segunda postulación del mismo correo a la misma vacante", async () => {
    const { unmount } = renderApp("/postular/2");
    await completar();
    await userEvent.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(await screen.findByText("¡Gracias por postular!")).toBeInTheDocument();
    unmount();

    renderApp("/postular/2");
    await completar();
    await userEvent.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Ya recibimos una postulación/);
  });
});