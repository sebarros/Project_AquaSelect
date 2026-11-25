import { describe, it, expect } from "vitest";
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

async function completar({ correo = "nuevo.postulante@correo.com" } = {}) {
  await userEvent.type(screen.getByLabelText(/Nombre completo/), "Paula Nueva");
  await userEvent.type(screen.getByLabelText(/Correo electrónico/), correo);
  await userEvent.type(screen.getByLabelText(/Teléfono/), "+56 9 1234 5678");
  await userEvent.selectOptions(screen.getByLabelText(/Experiencia en el área/), "1 a 3 años");
  await userEvent.selectOptions(screen.getByLabelText(/Disponibilidad/), "Inmediata");
  await userEvent.click(screen.getByLabelText(/Autorizo el uso de mis datos/));
}

describe("Vacantes iniciales", () => {
  it("incluye los 10 cargos solicitados, todos publicados", () => {
    expect(initialVacancies.map((v) => v.titulo).sort()).toEqual([...CARGOS].sort());
    expect(initialVacancies.every((v) => v.estado === "Publicada")).toBe(true);
  });
});

describe("Portal de empleos", () => {
  it("la bienvenida lleva al listado de oportunidades desde sus dos botones", async () => {
    renderApp("/empleos");
    const botones = screen.getAllByRole("link", { name: /Explorar oportunidades/ });
    expect(botones).toHaveLength(2);
    botones.forEach((boton) => expect(boton).toHaveAttribute("href", "/oportunidades"));
    await userEvent.click(botones[0]);
    expect(await screen.findByRole("heading", { name: "Oportunidades abiertas" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Explorar oportunidades/ })).not.toBeInTheDocument();
  });

  it("muestra las vacantes publicadas que vienen de la API y permite filtrar por texto", async () => {
    renderApp("/oportunidades");
    expect(await screen.findAllByRole("link", { name: /Ver detalle y postular/ })).toHaveLength(10);
    await userEvent.type(screen.getByLabelText("Buscar vacantes"), "contable");
    expect(screen.getAllByRole("link", { name: /Ver detalle y postular/ })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Analista Contable" })).toBeInTheDocument();
  });

  it("el login tiene un acceso visible al portal de empleos", () => {
    renderApp("/login");
    expect(screen.getByRole("link", { name: /portal de empleos/i })).toHaveAttribute("href", "/empleos");
  });
});

// PENDIENTE (paso 2): reescribir con el formulario actual (RUT y CV en PDF) y la subida a /api/cvs.
describe.skip("Postulación pública", () => {
  it("valida los campos obligatorios y no envía", async () => {
    renderApp("/postular/1");
    await userEvent.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(screen.getByText("Ingresa tu nombre completo.")).toBeInTheDocument();
    expect(screen.getByText("Selecciona tu nivel de experiencia.")).toBeInTheDocument();
    expect(screen.getByText(/Debes aceptar el tratamiento/)).toBeInTheDocument();
    expect(screen.queryByText("¡Gracias por postular!")).not.toBeInTheDocument();
  });

  it("al postular, aparece en el sistema con evaluador asignado automáticamente", async () => {
    renderApp("/postular/4");
    await completar();
    await userEvent.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(screen.getByText("¡Gracias por postular!")).toBeInTheDocument();
    expect(screen.getByText(/^#\d{3}$/)).toBeInTheDocument();

    expect(screen.queryByRole("link", { name: "Acceso equipo" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("link", { name: /Volver al inicio/ }));
    await userEvent.click(screen.getByRole("link", { name: "Acceso interno" }));
    await userEvent.type(screen.getByLabelText("Correo institucional"), "ana.torres@gmail.cl");
    await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
    await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
    await userEvent.click(screen.getByRole("link", { name: "Solicitudes" }));

    const fila = screen.getByText("Paula Nueva").closest("tr");
    expect(within(fila).getByText("Ingeniero de Soporte TI")).toBeInTheDocument();
    expect(within(fila).getByText("Portal")).toBeInTheDocument();
    expect(within(fila).getByText("Pendiente")).toBeInTheDocument();
    expect(within(fila).getByText(/Carlos Muñoz|Patricia Vega|Rodrigo Núñez/)).toBeInTheDocument();
  });

  it("rechaza una segunda postulación del mismo correo a la misma vacante", async () => {
    const { unmount } = renderApp("/postular/2");
    await completar();
    await userEvent.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(screen.getByText("¡Gracias por postular!")).toBeInTheDocument();
    unmount();

    renderApp("/postular/2");
    await completar();
    await userEvent.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Ya recibimos una postulación/);
  });
});
