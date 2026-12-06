import { describe, it, expect, vi, afterEach } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router-dom";
import App from "./App";
import { api, setToken } from "./utils/api";
import { initialCandidates, initialRequests } from "./data/initialData";

let ir;
function Espia() {
  ir = useNavigate();
  return null;
}

const renderApp = (ruta = "/") =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Espia />
      <App />
    </MemoryRouter>
  );

async function login(correo = "ana.torres@gmail.cl") {
  await userEvent.type(screen.getByLabelText("Correo institucional"), correo);
  await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
  await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
}

const silenciar = () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
};

const filaEsperada = (texto) =>
  waitFor(() => {
    const fila = screen.getAllByText(texto).map((el) => el.closest("tr")).find(Boolean);
    expect(fila).toBeTruthy();
    return fila;
  });

afterEach(() => vi.restoreAllMocks());

describe("Sesión", () => {
  it("restaura la sesión cuando hay un token guardado", async () => {
    setToken("test-jwt");
    renderApp("/");
    expect(await screen.findByRole("heading", { name: "Hola, Ana Torres" })).toBeInTheDocument();
  });

  it("descarta el token cuando la sesión ya no es válida", async () => {
    setToken("vencido");
    vi.spyOn(api, "me").mockRejectedValue(new Error("Sesión expirada"));
    renderApp("/candidatos");
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("avisa cuando no se pueden cargar los datos del backend", async () => {
    silenciar();
    vi.spyOn(api, "candidates").mockRejectedValue(new Error("Backend caído"));
    renderApp("/login");
    await login();
    expect(await screen.findByText(/No fue posible cargar los datos: Backend caído/)).toBeInTheDocument();
  });

  it("registra el error cuando no se pueden cargar las vacantes públicas", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(api, "publicVacancies").mockRejectedValue(new Error("sin conexión"));
    renderApp("/oportunidades");
    await waitFor(() => expect(error).toHaveBeenCalled());
  });
});

describe("Rutas inexistentes y permisos", () => {
  it("el analista ve mensajes claros para candidatos y solicitudes que no existen", async () => {
    renderApp("/login");
    await login();
    await screen.findByRole("heading", { name: "Hola, Ana Torres" });

    act(() => ir("/candidatos/9999/editar"));
    expect(await screen.findByText("La página que buscas no existe.")).toBeInTheDocument();

    act(() => ir("/solicitudes/9999/editar"));
    expect(await screen.findByText("La página que buscas no existe.")).toBeInTheDocument();
  });

  it("el evaluador ya no utiliza la ruta de consulta", async () => {
    renderApp("/login");
    await login("carlos.munoz@gmail.cl");
    await screen.findByRole("heading", { name: "Hola, Carlos Muñoz" });
    act(() => ir("/mis-solicitudes/9999/consultar"));
    expect(await screen.findByText("La página que buscas no existe.")).toBeInTheDocument();
  });

  it("el evaluador no puede administrar vacantes", async () => {
    renderApp("/login");
    await login("carlos.munoz@gmail.cl");
    await screen.findByRole("heading", { name: "Hola, Carlos Muñoz" });
    act(() => ir("/vacantes"));
    expect(await screen.findByRole("heading", { name: "Hola, Carlos Muñoz" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Administrar vacantes" })).not.toBeInTheDocument();
  });
});

describe("Administración de vacantes", () => {
  async function abrirVacantes() {
    renderApp("/login");
    await login();
    await userEvent.click(await screen.findByRole("link", { name: "Vacantes" }));
    await screen.findByRole("heading", { name: "Administrar vacantes" });
    await screen.findByText("Analista Contable");
  }

  it("crea y elimina una vacante", async () => {
    await abrirVacantes();
    await userEvent.click(screen.getByRole("button", { name: "+ Nueva vacante" }));
    await userEvent.type(screen.getByLabelText(/Nombre del cargo/), "QA Automatización");
    await userEvent.selectOptions(screen.getByLabelText(/Área o familia/), "Tecnología");
    await userEvent.type(screen.getByLabelText(/Ubicación/), "Puerto Montt");
    await userEvent.type(screen.getByLabelText(/Descripción del cargo/), "Automatiza pruebas");
    await userEvent.type(screen.getByLabelText(/Requisitos/), "Cypress");
    await userEvent.click(screen.getByRole("button", { name: "Guardar vacante" }));

    expect(await screen.findByText(/Vacante "QA Automatización" guardada\./)).toBeInTheDocument();
    const fila = await filaEsperada("QA Automatización");
    await userEvent.click(within(fila).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Eliminar vacante" }));

    expect(await screen.findByText("Vacante eliminada del portal público.")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("QA Automatización")).not.toBeInTheDocument());
  });

  it("edita una vacante existente", async () => {
    await abrirVacantes();
    const fila = screen.getByText("Analista Contable").closest("tr");
    await userEvent.click(within(fila).getByRole("button", { name: "Editar" }));
    await userEvent.clear(screen.getByLabelText(/Ubicación/));
    await userEvent.type(screen.getByLabelText(/Ubicación/), "Osorno");
    await userEvent.click(screen.getByRole("button", { name: "Guardar vacante" }));

    expect(await screen.findByText(/Vacante "Analista Contable" guardada\./)).toBeInTheDocument();
    expect(await filaEsperada("Osorno")).toBeTruthy();
  });

  it("muestra el error cuando no se puede guardar una vacante", async () => {
    vi.spyOn(api, "updateVacancy").mockRejectedValue(new Error("Fallo al guardar vacante"));
    await abrirVacantes();
    const fila = screen.getByText("Analista Contable").closest("tr");
    await userEvent.click(within(fila).getByRole("button", { name: "Despublicar" }));
    expect(await screen.findByText("Fallo al guardar vacante")).toBeInTheDocument();
  });

  it("muestra el error cuando no se puede eliminar una vacante", async () => {
    vi.spyOn(api, "deleteVacancy").mockRejectedValue(new Error("Fallo al eliminar vacante"));
    await abrirVacantes();
    const fila = screen.getByText("Analista Contable").closest("tr");
    await userEvent.click(within(fila).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Eliminar vacante" }));
    expect(await screen.findByText("Fallo al eliminar vacante")).toBeInTheDocument();
  });
});

describe("Errores en solicitudes y candidatos", () => {
  it("no permite crear otra solicitud para un candidato que ya tiene una y deja elegir a otro", async () => {
    renderApp("/login");
    await login();
    await screen.findByRole("heading", { name: "Hola, Ana Torres" });
    await screen.findByText(initialRequests[0].candidato);
    await userEvent.click(await screen.findByRole("link", { name: "Candidatos" }));
    await userEvent.click((await screen.findAllByRole("button", { name: "Nueva solicitud" }))[0]);
    await userEvent.selectOptions(screen.getByLabelText("Candidato"), String(initialRequests[0].candidatoId));
    await userEvent.click(await screen.findByRole("button", { name: "Crear solicitud" }));
    expect(await screen.findByText(/Este candidato ya tiene una solicitud registrada/)).toBeInTheDocument();

    const libre = initialCandidates.find((c) => c.id !== initialRequests[0].candidatoId);
    await userEvent.selectOptions(screen.getByLabelText("Candidato"), String(libre.id));
    expect(screen.queryByText(/Este candidato ya tiene una solicitud registrada/)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Cargo")).toHaveValue(libre.cargo);
  });

  it("muestra el error cuando no se puede eliminar una solicitud", async () => {
    vi.spyOn(api, "deleteApplication").mockRejectedValue(new Error("Fallo al eliminar solicitud"));
    renderApp("/login");
    await login();
    await userEvent.click(await screen.findByRole("link", { name: "Solicitudes" }));
    const fila = await filaEsperada("Martín Rojas");
    await userEvent.click(within(fila).getByRole("button", { name: /Acciones de la solicitud/ }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Eliminar" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }));
    expect(await screen.findByText("Fallo al eliminar solicitud")).toBeInTheDocument();
  });

  it("muestra el error cuando no se puede registrar un candidato", async () => {
    vi.spyOn(api, "createCandidate").mockRejectedValue(new Error("Fallo al guardar candidato"));
    renderApp("/login");
    await login();
    await userEvent.click(await screen.findByRole("link", { name: "Candidatos" }));
    await userEvent.click(screen.getByRole("link", { name: "+ Registrar candidato" }));
    await userEvent.type(screen.getByLabelText("Nombre completo"), "Ignacio Prueba");
    await userEvent.type(screen.getByLabelText("Correo"), "ignacio@demo.cl");
    await userEvent.type(screen.getByLabelText("Teléfono"), "+56 9 5555 9999");
    await userEvent.selectOptions(screen.getByLabelText("Cargo al que postula"), "Analista de Datos");
    await userEvent.selectOptions(screen.getByLabelText("Familia de cargo"), "Tecnología");
    await userEvent.click(screen.getByRole("button", { name: "Guardar candidato" }));
    expect(await screen.findByText("Fallo al guardar candidato")).toBeInTheDocument();
  });

  it("muestra el error cuando no se puede guardar la evaluación", async () => {
    vi.spyOn(api, "updateApplication").mockRejectedValue(new Error("Fallo al guardar evaluación"));
    renderApp("/login");
    await login("carlos.munoz@gmail.cl");
    await userEvent.click(await screen.findByRole("link", { name: "Mis solicitudes" }));
    const fila = await filaEsperada("Valentina Soto");
    await userEvent.click(within(fila).getByRole("link", { name: "Evaluar" }));
    await userEvent.type(screen.getByLabelText("Resultado general"), "Resultado general favorable");
    await userEvent.type(screen.getByLabelText("Observaciones"), "Sin observaciones relevantes");
    await userEvent.selectOptions(screen.getByLabelText("Estado"), "Finalizada");
    await userEvent.click(screen.getByRole("button", { name: "Guardar evaluación" }));
    expect(await screen.findByText("Fallo al guardar evaluación")).toBeInTheDocument();
  });
});

describe("Postulación pública: errores", () => {
  async function postular(ruta = "/postular/4") {
    renderApp(ruta);
    await userEvent.type(await screen.findByLabelText(/Nombre completo/), "Paula Nueva");
    await userEvent.type(screen.getByLabelText(/Correo electrónico/), "paula@correo.cl");
    await userEvent.type(screen.getByLabelText(/Teléfono/), "+56 9 1234 5678");
    await userEvent.type(screen.getByLabelText(/RUT/), "12.345.678-5");
    await userEvent.upload(
      document.getElementById("post-cv"),
      new File(["%PDF-1.4 cv"], "cv.pdf", { type: "application/pdf" })
    );
  }

  it("muestra el mensaje del backend cuando la postulación es rechazada", async () => {
    vi.spyOn(api, "apply").mockRejectedValue(new Error("Esta vacante no tiene cupos disponibles."));
    await postular();
    await userEvent.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(await screen.findByText("Esta vacante no tiene cupos disponibles.")).toBeInTheDocument();
  });

  it("confirma la postulación aunque falle la actualización del listado público", async () => {
    silenciar();
    await postular();
    vi.spyOn(api, "publicVacancies").mockRejectedValue(new Error("sin red"));
    await userEvent.click(screen.getByRole("button", { name: /Enviar postulación/ }));
    expect(await screen.findByRole("heading", { name: "¡Gracias por postular!" })).toBeInTheDocument();
  });
});
