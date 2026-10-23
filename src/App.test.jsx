import { describe, it, expect } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router-dom";
import App from "./App";

let ir;
function Espia() {
  ir = useNavigate();
  return null;
}

function renderApp(ruta = "/") {
  return render(<MemoryRouter initialEntries={[ruta]}><Espia /><App /></MemoryRouter>);
}

async function login(rol = "Analista de Reclutamiento", password) {
  await userEvent.selectOptions(screen.getByLabelText("Perfil de acceso"), rol);
  if (password !== undefined) {
    await userEvent.clear(screen.getByLabelText("Contraseña de demostración"));
    if (password) await userEvent.type(screen.getByLabelText("Contraseña de demostración"), password);
  }
  await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
}

describe("Autenticación y rutas protegidas", () => {
  it("redirige al login si se entra a una ruta protegida sin sesión", () => {
    renderApp("/candidatos");
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("contraseña incorrecta muestra error y no entra", async () => {
    renderApp("/login");
    await login("Analista de Reclutamiento", "9999");
    expect(screen.getByText(/Contraseña incorrecta/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("login correcto lleva al dashboard del rol y cerrar sesión vuelve al login", async () => {
    renderApp("/login");
    await login("Analista de Reclutamiento");
    expect(screen.getByRole("heading", { name: "Hola, Ana Torres" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("un evaluador no puede acceder a /candidatos (guard por rol)", async () => {
    renderApp("/login");
    await login("Profesional Evaluador");
    act(() => ir("/candidatos"));
    expect(screen.getByRole("heading", { name: "Hola, Carlos Muñoz" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Candidatos" })).not.toBeInTheDocument();
  });

  it("una ruta inexistente muestra la página 404", async () => {
    renderApp("/login");
    await login();
    act(() => ir("/ruta-que-no-existe"));
    expect(screen.getByText(/no existe/i)).toBeInTheDocument();
  });
});

describe("Flujo candidato → solicitud → evaluación", () => {
  it("el analista registra un candidato y crea su solicitud", async () => {
    renderApp("/login");
    await login();

    await userEvent.click(screen.getByRole("link", { name: "Candidatos" }));
    await userEvent.click(screen.getByRole("link", { name: "+ Registrar candidato" }));
    await userEvent.type(screen.getByLabelText("Nombre completo"), "Ignacio Prueba");
    await userEvent.type(screen.getByLabelText("Correo"), "ignacio@demo.cl");
    await userEvent.type(screen.getByLabelText("Teléfono"), "+56 9 5555 9999");
    await userEvent.type(screen.getByLabelText("Cargo al que postula"), "Tester QA");
    await userEvent.type(screen.getByLabelText("Familia de cargo"), "Tecnología");
    await userEvent.click(screen.getByRole("button", { name: "Guardar candidato" }));

    // feedback explícito de operación simulada + el candidato aparece en la tabla
    expect(screen.getByRole("status")).toHaveTextContent(/registrado.*Simulación/i);
    const fila = screen.getByText("Ignacio Prueba").closest("tr");
    await userEvent.click(within(fila).getByRole("link", { name: "Nueva solicitud" }));

    // candidato y cargo llegan precargados desde la query string
    expect(screen.getByLabelText("Candidato")).toHaveDisplayValue("Ignacio Prueba");
    expect(screen.getByLabelText("Cargo")).toHaveValue("Tester QA");
    await userEvent.click(screen.getByRole("button", { name: "Crear solicitud" }));

    const filaSolicitud = screen.getByText("Ignacio Prueba").closest("tr");
    expect(within(filaSolicitud).getByText("Pendiente")).toBeInTheDocument();
  });

  it("el evaluador valida el formulario, registra la evaluación y el estado se actualiza", async () => {
    renderApp("/login");
    await login("Profesional Evaluador");

    await userEvent.click(screen.getByRole("link", { name: "Mis solicitudes" }));
    const fila = screen.getByText("Valentina Soto").closest("tr");
    expect(within(fila).getByText("Pendiente")).toBeInTheDocument();
    await userEvent.click(within(fila).getByRole("link", { name: "Ver detalle" }));
    await userEvent.click(screen.getByRole("button", { name: "Registrar evaluación" }));

    // intento inválido: no avanza
    await userEvent.click(screen.getByRole("button", { name: "Guardar evaluación" }));
    expect(screen.getByText("El resultado general es obligatorio.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Registrar evaluación" })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Resultado general"), "Resultado general favorable");
    await userEvent.type(screen.getByLabelText("Observaciones"), "Sin observaciones relevantes");
    await userEvent.selectOptions(screen.getByLabelText("Estado"), "Finalizada");
    await userEvent.click(screen.getByRole("button", { name: "Guardar evaluación" }));

    expect(screen.getByRole("status")).toHaveTextContent(/Finalizada/);
    const filaActualizada = screen.getByText("Valentina Soto").closest("tr");
    expect(within(filaActualizada).getByText("Finalizada")).toBeInTheDocument();
  });
});

describe("Guard de evaluación", () => {
  it("una solicitud finalizada no se puede evaluar por URL directa: redirige al detalle", async () => {
    renderApp("/login");
    await login("Profesional Evaluador");
    act(() => ir("/solicitudes/3/evaluacion"));
    expect(screen.getByRole("heading", { name: "Detalle de solicitud" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Registrar evaluación" })).not.toBeInTheDocument();
  });
});
