import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import DashboardPage from "./DashboardPage";
import CandidatesPage from "./CandidatesPage";
import EvaluationPage from "./EvaluationPage";
import IndicatorsPage from "./IndicatorsPage";
import LoginPage from "./LoginPage";
import PublicJobsPage from "./PublicJobsPage";
import PublicLandingPage from "./PublicLandingPage";
import PublicVacanciesPage from "./PublicVacanciesPage";
import PublicApplicationPage from "./PublicApplicationPage";
import RequestFormPage from "./RequestFormPage";
import { initialCandidates, initialRequests } from "../data/initialData";
import { initialVacancies } from "../data/initialVacancies";

const analista = { nombre: "Ana Torres", rol: "Analista de Reclutamiento" };
const evaluador = { nombre: "Carlos Muñoz", rol: "Profesional Evaluador" };

const renderRouter = (element, route = "/") =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="/postular/:id" element={element} />
        <Route path="*" element={element} />
      </Routes>
    </MemoryRouter>
  );

describe("páginas de gestión", () => {
  it("Dashboard permite filtrar solicitudes y muestra el estado vacío", async () => {
    renderRouter(
      <DashboardPage
        usuario={analista}
        data={{ candidatos: 12, pendientes: 4, proceso: 3, finalizadas: 5 }}
        solicitudes={initialRequests}
      />
    );
    expect(screen.getByRole("heading", { name: "Hola, Ana Torres" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Pendientes" }));
    expect(screen.getByText("Mostrando 5 de 5 solicitudes registradas")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "En proceso" }));
    expect(screen.getByText("Mostrando 4 de 4 solicitudes registradas")).toBeInTheDocument();
  });

  it("Dashboard de evaluador solo muestra solicitudes propias", () => {
    const propias = initialRequests.filter((s) => s.responsable === evaluador.nombre);
    renderRouter(
      <DashboardPage
        usuario={evaluador}
        data={{ candidatos: 12, pendientes: 2, proceso: 1, finalizadas: 1 }}
        solicitudes={initialRequests}
      />
    );
    expect(screen.getByRole("link", { name: /Ver todas/ })).toHaveAttribute("href", "/mis-solicitudes");
    expect(screen.getByText(new RegExp(`Mostrando ${Math.min(5, propias.length)}`))).toBeInTheDocument();
  });

  it("CandidatesPage muestra candidatos y permite cambiar la búsqueda", async () => {
    renderRouter(
      <CandidatesPage candidatos={initialCandidates} solicitudes={initialRequests} />
    );
    expect(screen.getByRole("heading", { name: "Candidatos" })).toBeInTheDocument();
    const search = screen.getByRole("textbox");
    await userEvent.type(search, "Valentina");
    expect(screen.getByText("Valentina Soto")).toBeInTheDocument();
    await userEvent.clear(search);
    expect(screen.getAllByRole("row").length).toBeGreaterThan(1);
  });

  it("IndicatorsPage renderiza indicadores y solicitudes recientes", () => {
    renderRouter(
      <IndicatorsPage
        data={{ candidatos: 12, pendientes: 4, proceso: 3, finalizadas: 5 }}
        solicitudes={initialRequests}
      />
    );
    expect(screen.getByRole("heading", { name: "Indicadores" })).toBeInTheDocument();
    // 12 candidatos y 12 solicitudes registradas.
    expect(screen.getAllByText("12")).toHaveLength(2);
    expect(screen.getByText("Distribución")).toBeInTheDocument();
  });

  it("EvaluationPage muestra formulario y valida campos obligatorios", async () => {
    const onSave = vi.fn();
    const solicitud = {
      ...initialRequests.find((s) => s.estado !== "Finalizada"),
      fechaEvaluacion: "",
      resultado: "",
      evaluacion: ""
    };
    renderRouter(
      <EvaluationPage
        solicitud={solicitud}
        candidato={initialCandidates.find((c) => c.id === solicitud.candidatoId)}
        vacante={initialVacancies.find((v) => v.id === solicitud.vacanteId)}
        usuario={evaluador}
        onSave={onSave}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByRole("heading", { name: "Registrar evaluación" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Guardar evaluación" }));
    expect(screen.getByText("El resultado general es obligatorio.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("EvaluationPage en modo solo lectura no muestra guardado", () => {
    const solicitud = { ...initialRequests.find((s) => s.estado === "Finalizada") };
    renderRouter(
      <EvaluationPage
        solicitud={solicitud}
        candidato={initialCandidates.find((c) => c.id === solicitud.candidatoId)}
        vacante={initialVacancies.find((v) => v.id === solicitud.vacanteId)}
        usuario={evaluador}
        soloLectura
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByRole("heading", { name: "Evaluación registrada" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Guardar evaluación" })).not.toBeInTheDocument();
  });

  it("RequestFormPage crea una solicitud con datos iniciales", async () => {
    const onSave = vi.fn();
    renderRouter(
      <RequestFormPage
        candidatos={initialCandidates}
        candidatoInicial={initialCandidates[0]}
        solicitudes={[]}
        evaluadores={["Carlos Muñoz"]}
        onSave={onSave}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByRole("heading", { name: "Crear solicitud de evaluación" })).toBeInTheDocument();
    expect(screen.getByLabelText("Candidato")).toHaveDisplayValue(initialCandidates[0].nombre);
    await userEvent.click(screen.getByRole("button", { name: "Crear solicitud" }));
    expect(onSave).toHaveBeenCalled();
  });
});

describe("páginas públicas", () => {
  it("PublicJobsPage muestra el contenido institucional", () => {
    renderRouter(<PublicJobsPage />);
    expect(screen.getByRole("heading", { name: "¿Quiénes somos?" })).toBeInTheDocument();
    expect(screen.getByText("Integridad")).toBeInTheDocument();
  });

  it("PublicLandingPage muestra los pasos de postulación", () => {
    renderRouter(<PublicLandingPage />);
    expect(screen.getByRole("heading", { name: "Tu próximo desafío comienza aquí" })).toBeInTheDocument();
    expect(screen.getByText("Elige una vacante")).toBeInTheDocument();
  });

  it("PublicVacanciesPage lista vacantes y permite buscar", async () => {
    renderRouter(<PublicVacanciesPage vacantes={initialVacancies} />);
    expect(screen.getByRole("heading", { name: "Oportunidades abiertas" })).toBeInTheDocument();
    const input = screen.getByPlaceholderText(/buscar/i);
    await userEvent.type(input, "Analista");
    expect(screen.getAllByText(/Analista/).length).toBeGreaterThan(0);
  });

  it("PublicVacanciesPage muestra estado vacío cuando no hay coincidencias", async () => {
    renderRouter(<PublicVacanciesPage vacantes={initialVacancies} />);
    const input = screen.getByPlaceholderText(/buscar/i);
    await userEvent.type(input, "ZZZ_NO_EXISTE");
    expect(screen.getByRole("heading", { name: /No encontramos vacantes/i })).toBeInTheDocument();
  });

  it("PublicApplicationPage muestra vacante inexistente", () => {
    renderRouter(
      <PublicApplicationPage vacantes={initialVacancies} onApply={vi.fn()} />,
      "/postular/99999"
    );
    expect(screen.getByRole("heading", { name: /Esta vacante ya no está disponible/i })).toBeInTheDocument();
  });

  it("PublicApplicationPage muestra formulario para vacante publicada", () => {
    renderRouter(
      <PublicApplicationPage vacantes={initialVacancies} onApply={vi.fn()} />,
      `/postular/${initialVacancies[0].id}`
    );
    expect(screen.getByRole("heading", { name: initialVacancies[0].titulo })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nombre completo/i)).toBeInTheDocument();
  });

  it("LoginPage muestra error de autenticación y permite reintentar", async () => {
    const onLogin = vi.fn()
      .mockRejectedValueOnce(new Error("Correo o contraseña incorrectos."))
      .mockResolvedValueOnce({});
    renderRouter(<LoginPage onLogin={onLogin} />);
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/correo/i), "ana@example.cl");
    await userEvent.type(screen.getByLabelText(/contraseña/i), "1234");
    await userEvent.click(screen.getByRole("button", { name: /Ingresar al sistema/i }));
    expect(await screen.findByText(/Correo o contraseña incorrectos/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Ingresar al sistema/i }));
    expect(onLogin).toHaveBeenCalledTimes(2);
  });
});
