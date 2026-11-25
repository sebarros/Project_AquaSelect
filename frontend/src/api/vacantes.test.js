import { describe, it, expect } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { iniciarSesionApi } from "./auth";
import { sesion } from "./http";
import {
  actualizarVacante,
  crearVacante,
  eliminarVacanteApi,
  listarVacantes,
  listarVacantesPublicas
} from "./vacantes";

const nueva = {
  titulo: "Analista de Prueba", area: "Tecnología", ubicacion: "Santiago, Chile", modalidad: "Remota",
  jornada: "Jornada completa", tipoContrato: "Indefinido", salario: "$1.500.000", cupos: 2,
  descripcion: "Cargo de prueba.", responsabilidades: ["Analizar", "Reportar"], requisitos: ["SQL"],
  beneficios: [], estado: "Borrador"
};

describe("API de vacantes", () => {
  it("el portal público lista solo las publicadas, sin necesidad de sesión", async () => {
    const lista = await listarVacantesPublicas();
    expect(lista).toHaveLength(10);
    expect(lista.every((v) => v.estado === "Publicada")).toBe(true);
    expect(Array.isArray(lista[0].responsabilidades)).toBe(true);
  });

  it("el listado interno exige sesión de analista", async () => {
    await expect(listarVacantes()).rejects.toMatchObject({ status: 401 });
    await iniciarSesionApi("carlos.munoz@gmail.cl", "1234");
    await expect(listarVacantes()).rejects.toMatchObject({ status: 403 });
    await iniciarSesionApi("ana.torres@gmail.cl", "1234");
    expect(await listarVacantes()).toHaveLength(10);
  });

  it("crea, actualiza y elimina una vacante con sus cupos", async () => {
    await iniciarSesionApi("ana.torres@gmail.cl", "1234");
    const creada = await crearVacante(nueva);
    expect(creada).toMatchObject({ titulo: "Analista de Prueba", cupos: 2, estado: "Borrador" });
    expect(creada.id).toBeGreaterThan(0);

    const publicada = await actualizarVacante({ ...creada, estado: "Publicada", cupos: 3 });
    expect(publicada).toMatchObject({ id: creada.id, estado: "Publicada", cupos: 3 });
    expect((await listarVacantesPublicas()).some((v) => v.id === creada.id)).toBe(true);

    await eliminarVacanteApi(creada.id);
    expect((await listarVacantes()).some((v) => v.id === creada.id)).toBe(false);
  });

  it("envía los cupos como entero de 1 o más y las listas como arreglos, sin el contador de postulaciones", async () => {
    let enviado;
    server.use(http.post("/api/vacancies", async ({ request }) => {
      enviado = await request.json();
      return HttpResponse.json({ ...enviado, id: 99 }, { status: 201 });
    }));
    sesion.guardar("mock.u1.x");
    await crearVacante({ ...nueva, cupos: "0", requisitos: "SQL\nExcel", postulaciones: 5 });
    expect(enviado.cupos).toBe(1);
    expect(enviado.requisitos).toEqual(["SQL", "Excel"]);
    expect(enviado).not.toHaveProperty("postulaciones");
  });

  it("informa un error del servidor al actualizar una vacante que no existe", async () => {
    await iniciarSesionApi("ana.torres@gmail.cl", "1234");
    await expect(actualizarVacante({ ...nueva, id: 9999 })).rejects.toMatchObject({ status: 404 });
    await expect(eliminarVacanteApi(9999)).rejects.toMatchObject({ status: 404 });
  });
});
