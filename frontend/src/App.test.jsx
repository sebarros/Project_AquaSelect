import { describe, it, expect } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router-dom";
import App from "./App";
import { hoyISO } from "./utils/dates";

let ir;
function Espia() {
  ir = useNavigate();
  return null;
}

function renderApp(ruta = "/") {
  return render(
      <MemoryRouter initialEntries={[ruta]}>
        <Espia />
        <App />
      </MemoryRouter>
  );
}

async function login(correo = "ana.torres@gmail.cl", password = "1234") {
  await userEvent.type(screen.getByLabelText("Correo institucional"), correo);
  if (password) await userEvent.type(screen.getByLabelText("Contraseña"), password);
  await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
}

const filaDe = (texto) => screen.getByText(texto).closest("tr");
 
const filaEsperada = (texto) =>
  waitFor(() => {
    const fila = screen.getAllByText(texto).map((el) => el.closest("tr")).find(Boolean);
    expect(fila).toBeTruthy();
    return fila;
  });
const abrirMenu = (fila) =>
    userEvent.click(within(fila).getByRole("button", { name: /Acciones de la solicitud/ }));

describe("Login", () => {
  it("el campo de contraseña inicia vacío", () => {
    renderApp("/login");
    expect(screen.getByLabelText("Correo institucional")).toHaveValue("");
    expect(screen.getByLabelText("Contraseña")).toHaveValue("");
  });

  it("permite ingresar correo y contraseña sin seleccionar manualmente el rol", () => {
    renderApp("/login");
    expect(screen.getByLabelText("Correo institucional")).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña")).toBeInTheDocument();
    expect(screen.queryByLabelText("Perfil de acceso")).not.toBeInTheDocument();
  });

  it("sin contraseña o con una incorrecta muestra error y no entra", async () => {
    renderApp("/login");
    await login("ana.torres@gmail.cl", "");
    expect(screen.getByText("Ingresa tu contraseña.")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Contraseña"), "9999");
    await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
    expect(screen.getByText(/Correo o contraseña incorrectos/)).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("mantiene el error hasta volver a enviar el formulario aunque se corrija la contraseña", async () => {
    renderApp("/login");
    await login("ana.torres@gmail.cl", "9999");
    await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
    expect(screen.getByText(/Correo o contraseña incorrectos/)).toBeInTheDocument();

    const password = screen.getByLabelText("Contraseña");
    await userEvent.clear(password);
    await userEvent.type(password, "1234");

    expect(screen.getByText(/Correo o contraseña incorrectos/)).toBeInTheDocument();
    expect(password).toHaveClass("is-invalid");

    await userEvent.click(screen.getByRole("button", { name: "Ingresar al sistema" }));
    expect(screen.queryByText(/Correo o contraseña incorrectos/)).not.toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Hola, Ana Torres" })).toBeInTheDocument();
  });

  it("login correcto lleva al dashboard y cerrar sesión vuelve al login", async () => {
    renderApp("/login");
    await login();
    expect(await screen.findByRole("heading", { name: "Hola, Ana Torres" })).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { name: "Cerrar sesión" })[0]);
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });
});

describe("Rutas y permisos", () => {
  it("redirige al login si se entra a una ruta protegida sin sesión", () => {
    renderApp("/candidatos");
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("un evaluador no puede acceder a /candidatos", async () => {
    renderApp("/login");
    await login("carlos.munoz@gmail.cl");
    act(() => ir("/candidatos"));
    expect(await screen.findByRole("heading", { name: "Hola, Carlos Muñoz" })).toBeInTheDocument();
  });

  it("rutas inexistentes (incluida la antigua /solicitudes/:id de detalle) muestran 404", async () => {
    renderApp("/login");
    await login();
    act(() => ir("/solicitudes/1"));
    expect(await screen.findByText(/no existe/i)).toBeInTheDocument();
  });

  it("el menú móvil tiene el icono de hamburguesa", async () => {
    renderApp("/login");
    await login();
    expect(
        (await screen.findByRole("button", { name: "Abrir menú" })).querySelector("svg")
    ).toBeInTheDocument();
  });
});

describe("Dashboard", () => {
  it("ya no muestra el bloque 'Cómo funciona' y el seguimiento ocupa el ancho completo", async () => {
    renderApp("/login");
    await login();
    expect(screen.queryByText("Cómo funciona")).not.toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Solicitudes recientes" })).toBeInTheDocument();
  });
});

describe("Flujo del analista", () => {
  it("registra un candidato y crea su solicitud con la fecha de hoy como mínimo", async () => {
    renderApp("/login");
    await login();

    await userEvent.click(await screen.findByRole("link", { name: "Candidatos" }));
    await userEvent.click(screen.getByRole("button", { name: "+ Crear candidato" }));
    await userEvent.type(screen.getByLabelText("Nombre completo"), "Ignacio Prueba");
    await userEvent.type(screen.getByLabelText("Correo"), "ignacio@demo.cl");
    await userEvent.type(screen.getByLabelText("Teléfono"), "+56 9 5555 9999");
    await userEvent.selectOptions(
        screen.getByLabelText("Cargo al que postula"),
        "Analista de Datos"
    );
    await userEvent.selectOptions(screen.getByLabelText("Familia de cargo"), "Tecnología");
    await userEvent.click(screen.getByRole("button", { name: "Guardar candidato" }));

    expect(screen.getByRole("status")).toHaveTextContent(/registrado/i);
    await userEvent.click(
        within(await filaEsperada("Ignacio Prueba")).getByRole("button", { name: "Nueva solicitud" })
    );

    expect(screen.getByLabelText("Candidato")).toHaveDisplayValue("Ignacio Prueba");
    expect(screen.getByLabelText("Fecha de solicitud")).toHaveAttribute("min", hoyISO());
    await userEvent.click(screen.getByRole("button", { name: "Crear solicitud" }));

    expect(within(await filaEsperada("Ignacio Prueba")).getByText("Pendiente")).toBeInTheDocument();
  });

  it("no permite crear una solicitud con fecha anterior a hoy", async () => {
    renderApp("/login");
    await login();
    await userEvent.click(await screen.findByRole("link", { name: "Candidatos" }));
    await userEvent.click((await screen.findAllByRole("button", { name: "Nueva solicitud" }))[0]);
    const ayer = hoyISO(new Date(Date.now() - 24 * 60 * 60 * 1000));
    fireEvent.change(screen.getByLabelText("Fecha de solicitud"), { target: { value: ayer } });
    await userEvent.click(screen.getByRole("button", { name: "Crear solicitud" }));
    expect(screen.getByText("La fecha no puede ser anterior a hoy.")).toBeInTheDocument();
    expect(
        screen.getByRole("heading", { name: "Crear solicitud de evaluación" })
    ).toBeInTheDocument();
  });

  it("edita una solicitud desde el menú de 3 puntitos y cambia su evaluador", async () => {
    renderApp("/login");
    await login();
    await userEvent.click(await screen.findByRole("link", { name: "Solicitudes" }));
    await screen.findByText("Tomás Pérez");
    await abrirMenu(filaDe("Tomás Pérez"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Editar" }));

    expect(screen.getByRole("heading", { name: "Editar solicitud" })).toBeInTheDocument();
    expect(screen.getByLabelText("Candidato")).toBeDisabled();
    await userEvent.selectOptions(screen.getByLabelText("Evaluador responsable"), "Patricia Vega");
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(screen.getByRole("status")).toHaveTextContent(/actualizada/i);
    expect(within(await filaEsperada("Tomás Pérez")).getByText("Patricia Vega")).toBeInTheDocument();
  });

  it("al editar una solicitud antigua conserva su fecha original sin error", async () => {
    renderApp("/login");
    await login();
    await userEvent.click(await screen.findByRole("link", { name: "Solicitudes" }));
    await screen.findByText("Tomás Pérez");
    await abrirMenu(filaDe("Tomás Pérez"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Editar" }));
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(screen.queryByText("La fecha no puede ser anterior a hoy.")).not.toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Solicitudes" })).toBeInTheDocument();
  });

  it("elimina una solicitud desde el menú tras confirmar", async () => {
    renderApp("/login");
    await login();
    await userEvent.click(await screen.findByRole("link", { name: "Solicitudes" }));
    await screen.findByText("Martín Rojas");
    await abrirMenu(filaDe("Martín Rojas"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Eliminar" }));
    await userEvent.click(
        within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" })
    );

    expect(screen.queryByText("Martín Rojas")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/eliminada/i);
  });

  it("al editar un candidato puede cambiar su evaluador y se refleja en sus solicitudes", async () => {
    renderApp("/login");
    await login();
    await userEvent.click(await screen.findByRole("link", { name: "Candidatos" }));
    await screen.findByText("Valentina Soto");
    await userEvent.click(within(filaDe("Valentina Soto")).getByRole("link", { name: "Editar" }));
    expect(screen.getByLabelText("Evaluador asignado")).toHaveValue("Carlos Muñoz");
    await userEvent.selectOptions(screen.getByLabelText("Evaluador asignado"), "Rodrigo Núñez");
    await userEvent.click(screen.getByRole("button", { name: "Guardar candidato" }));
    expect(screen.getByRole("status")).toHaveTextContent(/Evaluador asignado: Rodrigo Núñez/);

    await userEvent.click(await screen.findByRole("link", { name: "Solicitudes" }));
    await screen.findByText("Valentina Soto");
    expect(within(filaDe("Valentina Soto")).getByText("Rodrigo Núñez")).toBeInTheDocument();
  });
});

describe("Flujo del evaluador", () => {
  it("valida el formulario, registra la evaluación y el estado se actualiza", async () => {
    renderApp("/login");
    await login("carlos.munoz@gmail.cl");

    await userEvent.click(await screen.findByRole("link", { name: "Mis solicitudes" }));
    await screen.findByText("Valentina Soto");
    expect(within(filaDe("Valentina Soto")).getByText("Pendiente")).toBeInTheDocument();
    await userEvent.click(
        within(filaDe("Valentina Soto")).getByRole("link", { name: "Evaluar" })
    );

    await userEvent.click(screen.getByRole("button", { name: "Guardar evaluación" }));
    expect(screen.getByText("El resultado general es obligatorio.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Registrar evaluación" })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Resultado general"), "Resultado general favorable");
    await userEvent.type(screen.getByLabelText("Observaciones"), "Sin observaciones relevantes");
    await userEvent.selectOptions(screen.getByLabelText("Estado"), "Finalizada");
    await userEvent.click(screen.getByRole("button", { name: "Guardar evaluación" }));

    expect(screen.getByRole("status")).toHaveTextContent(/Finalizada/);
    expect(within(await filaEsperada("Valentina Soto")).getByText("Finalizada")).toBeInTheDocument();
  });

  it("una evaluación finalizada se abre en modo solo lectura", async () => {
    renderApp("/login");
    await login("carlos.munoz@gmail.cl");
    await userEvent.click(await screen.findByRole("link", { name: "Mis solicitudes" }));
    await screen.findByText("Camila Fuentes");
    await abrirMenu(filaDe("Camila Fuentes"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Consultar" }));

    expect(screen.getByRole("heading", { name: "Consultar solicitud #003" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Guardar evaluación" })).not.toBeInTheDocument();
    expect(screen.getByText("Resultado")).toBeInTheDocument();
  });

  it("un evaluador no puede evaluar solicitudes de otro evaluador (URL directa)", async () => {
    renderApp("/login");
    await login("patricia.vega@gmail.cl");
    act(() => ir("/solicitudes/1/evaluacion"));
    expect(await screen.findByRole("heading", { name: "Mis solicitudes" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Registrar evaluación" })).not.toBeInTheDocument();
  });
});