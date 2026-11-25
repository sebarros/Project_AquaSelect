import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { server } from "./mocks/server";
import App from "./App";

const renderApp = (ruta) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>
  );

async function entrarComoAnalista() {
  await userEvent.type(screen.getByLabelText("Correo institucional"), "ana.torres@gmail.cl");
  await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
  await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
  await screen.findByRole("heading", { name: "Hola, Ana Torres" });
  await userEvent.click(screen.getByRole("link", { name: "Vacantes" }));
  return screen.findByRole("heading", { name: "Administrar vacantes" });
}
const fila = (texto) => screen.getByText(texto).closest("tr");

describe("Ofertas conectadas a la API", () => {
  it("el portal público carga las ofertas publicadas sin iniciar sesión", async () => {
    renderApp("/oportunidades");
    expect(screen.getByText("Cargando vacantes...")).toBeInTheDocument();
    expect(await screen.findAllByRole("link", { name: /Ver detalle y postular/ })).toHaveLength(10);
  });

  it("el detalle público muestra los cupos y permite postular", async () => {
    renderApp("/postular/4");
    expect(await screen.findByRole("heading", { name: "Ingeniero de Soporte TI" })).toBeInTheDocument();
    expect(screen.getByText(/Cupos:/).closest("p")).toHaveTextContent("Cupos: 1");
  });

  it("una oferta inexistente o no publicada muestra el aviso de no disponible", async () => {
    renderApp("/postular/999");
    expect(await screen.findByRole("heading", { name: "Esta vacante ya no está disponible" })).toBeInTheDocument();
  });

  it("si la API falla, el portal queda sin ofertas pero no se rompe", async () => {
    server.use(http.get("/api/vacancies/public", () => HttpResponse.json({ error: "caído" }, { status: 500 })));
    renderApp("/oportunidades");
    expect(await screen.findByText(/no tenemos vacantes publicadas/i)).toBeInTheDocument();
  });

  it("el analista ve todas las ofertas, también borradores y cerradas", async () => {
    server.use(http.get("/api/vacancies", () => HttpResponse.json([
      { id: 1, titulo: "Cargo Publicado", area: "Finanzas", ubicacion: "X", modalidad: "Remota", estado: "Publicada", cupos: 3, responsabilidades: [], requisitos: [], beneficios: [] },
      { id: 2, titulo: "Cargo Borrador", area: "Finanzas", ubicacion: "X", modalidad: "Remota", estado: "Borrador", cupos: 1, responsabilidades: [], requisitos: [], beneficios: [] }
    ])));
    renderApp("/login");
    await entrarComoAnalista();
    expect(within(fila("Cargo Borrador")).getByText("Borrador")).toBeInTheDocument();
    expect(within(fila("Cargo Publicado")).getByText("3")).toBeInTheDocument();
  });

  it("despublica una oferta: se guarda en el servidor y cambia su estado", async () => {
    renderApp("/login");
    await entrarComoAnalista();
    await userEvent.click(within(fila("Analista de Datos")).getByRole("button", { name: "Despublicar" }));
    expect(await screen.findByText(/Vacante "Analista de Datos" actualizada/)).toBeInTheDocument();
    expect(within(fila("Analista de Datos")).getByText("Borrador")).toBeInTheDocument();
  });

  it("crea una oferta nueva con cupos y la muestra en la lista", async () => {
    renderApp("/login");
    await entrarComoAnalista();
    await userEvent.click(screen.getByRole("button", { name: "+ Nueva vacante" }));
    await userEvent.type(screen.getByLabelText("Nombre del cargo *"), "Cargo Creado");
    await userEvent.selectOptions(screen.getByLabelText("Área o familia *"), "Tecnología");
    await userEvent.type(screen.getByLabelText("Ubicación *"), "Remoto");
    await userEvent.clear(screen.getByLabelText("Cupos *"));
    await userEvent.type(screen.getByLabelText("Cupos *"), "3");
    await userEvent.type(screen.getByLabelText("Descripción del cargo *"), "Descripción");
    await userEvent.type(screen.getByLabelText("Requisitos *"), "SQL");
    await userEvent.click(screen.getByRole("button", { name: "Guardar vacante" }));
    expect(await screen.findByText(/Vacante "Cargo Creado" creada/)).toBeInTheDocument();
    expect(within(fila("Cargo Creado")).getByText("3")).toBeInTheDocument();
  });

  it("elimina una oferta tras confirmar", async () => {
    renderApp("/login");
    await entrarComoAnalista();
    await userEvent.click(within(fila("Analista Contable")).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Eliminar vacante" }));
    expect(await screen.findByText(/Vacante eliminada del portal público/)).toBeInTheDocument();
    expect(screen.queryByText("Analista Contable")).not.toBeInTheDocument();
  });

  it("muestra un aviso de error si el servidor rechaza guardar o eliminar", async () => {
    renderApp("/login");
    await entrarComoAnalista();
    server.use(
      http.put("/api/vacancies/:id", () => HttpResponse.json({ error: "Base de datos no disponible." }, { status: 500 })),
      http.delete("/api/vacancies/:id", () => HttpResponse.json({ error: "No se puede eliminar." }, { status: 409 }))
    );
    await userEvent.click(within(fila("Analista de Datos")).getByRole("button", { name: "Despublicar" }));
    expect(await screen.findByText(/No se pudo guardar la vacante\. Base de datos no disponible\./)).toBeInTheDocument();
    expect(within(fila("Analista de Datos")).getByText("Publicada")).toBeInTheDocument();

    await userEvent.click(within(fila("Analista Contable")).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Eliminar vacante" }));
    expect(await screen.findByText(/No se pudo eliminar la vacante\. No se puede eliminar\./)).toBeInTheDocument();
    expect(screen.getByText("Analista Contable")).toBeInTheDocument();
  });

  it("un evaluador no puede entrar a la administración de vacantes", async () => {
    renderApp("/login");
    await userEvent.type(screen.getByLabelText("Correo institucional"), "carlos.munoz@gmail.cl");
    await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
    await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
    await screen.findByRole("heading", { name: "Hola, Carlos Muñoz" });
    expect(screen.queryByRole("link", { name: "Vacantes" })).not.toBeInTheDocument();
  });
});
