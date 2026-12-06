import { describe, it, expect } from "vitest";
import {
  validarCandidato,
  validarSolicitud,
  validarEvaluacion,
  validarLogin,
  esValido
} from "./validators";

const candidatoOk = {
  nombre: "Ana Prueba",
  correo: "ana@demo.cl",
  telefono: "+56 9 5555 1234",
  cargo: "Analista",
  familia: "Tecnología"
};

describe("validarCandidato", () => {
  it("acepta un candidato completo y correcto", () => {
    expect(esValido(validarCandidato(candidatoOk))).toBe(true);
  });

  it("marca todos los campos obligatorios cuando el formulario está vacío", () => {
    const e = validarCandidato({ nombre: "", correo: "", telefono: "", cargo: "", familia: "" });
    expect(Object.keys(e)).toEqual(["nombre", "correo", "telefono", "cargo", "familia"]);
  });

  it("rechaza correos con formato inválido", () => {
    expect(validarCandidato({ ...candidatoOk, correo: "ana@demo" }).correo).toMatch(
      /correo válido/i
    );
    expect(validarCandidato({ ...candidatoOk, correo: "ana.demo.cl" }).correo).toBeDefined();
  });

  it("rechaza teléfonos con letras o muy cortos", () => {
    expect(validarCandidato({ ...candidatoOk, telefono: "abc" }).telefono).toBeDefined();
    expect(validarCandidato({ ...candidatoOk, telefono: "1234" }).telefono).toBeDefined();
  });

  it("trata los espacios en blanco como campo vacío", () => {
    expect(validarCandidato({ ...candidatoOk, nombre: "   " }).nombre).toMatch(/obligatorio/i);
  });
});

describe("validarSolicitud", () => {
  const base = {
    candidatoId: 1,
    cargo: "Analista",
    familia: "Tecnología",
    fecha: "2026-12-25",
    responsable: "Carlos Muñoz"
  };

  it("acepta una solicitud correcta", () => {
    expect(esValido(validarSolicitud(base, "2026-10-21"))).toBe(true);
  });

  it("exige candidato y responsable", () => {
    const e = validarSolicitud({ ...base, candidatoId: "", responsable: "" }, "2026-10-21");
    expect(e.candidatoId).toBeDefined();
    expect(e.responsable).toBeDefined();
  });

  it("rechaza fechas anteriores a hoy", () => {
    expect(validarSolicitud({ ...base, fecha: "2026-10-20" }, "2026-10-21").fecha).toMatch(
      /anterior a hoy/i
    );
  });

  it("acepta hoy y fechas futuras", () => {
    expect(validarSolicitud({ ...base, fecha: "2026-10-21" }, "2026-10-21").fecha).toBeUndefined();
    expect(validarSolicitud({ ...base, fecha: "2026-12-31" }, "2026-10-21").fecha).toBeUndefined();
  });

  it("al editar permite conservar la fecha original aunque ya sea pasada", () => {
    expect(
      validarSolicitud({ ...base, fecha: "2026-10-01" }, "2026-10-21", "2026-10-01").fecha
    ).toBeUndefined();
    expect(
      validarSolicitud({ ...base, fecha: "2026-10-02" }, "2026-10-21", "2026-10-01").fecha
    ).toBeDefined();
  });
});

describe("validarEvaluacion", () => {
  const base = {
    fechaEvaluacion: "2026-10-20",
    resultado: "Resultado general favorable",
    estado: "Finalizada"
  };

  it("acepta una evaluación completa", () => {
    expect(esValido(validarEvaluacion(base, "2026-10-20"))).toBe(true);
  });

  it("rechaza una fecha de evaluación anterior a hoy", () => {
    expect(
      validarEvaluacion({ ...base, fechaEvaluacion: "2026-10-19" }, "2026-10-20").fechaEvaluacion
    ).toMatch(/anterior a hoy/i);
  });

  it("exige un resultado con descripción mínima", () => {
    expect(validarEvaluacion({ ...base, resultado: "ok" }, "2026-10-20").resultado).toMatch(
      /10 caracteres/
    );
    for (const resultado of ["", "   ", null, undefined]) {
      expect(esValido(validarEvaluacion({ ...base, resultado }, "2026-10-20"))).toBe(true);
    }
  });
});

describe("validarLogin", () => {
  it("acepta correo y contraseña de demostración", () => {
    expect(
      esValido(
        validarLogin({ correo: "ana.torres@aquaselect.demo", password: "1234" }, [
          { correo: "ana.torres@aquaselect.demo", password: "1234" }
        ])
      )
    ).toBe(true);
  });
  it("rechaza contraseña vacía o incorrecta", () => {
    expect(validarLogin({ correo: "ana@demo.cl", password: "" }).password).toBeDefined();
    expect(
      validarLogin({ correo: "ana@demo.cl", password: "abcd" }, [
        { correo: "ana@demo.cl", password: "1234" }
      ]).password
    ).toMatch(/incorrectos/i);
  });
});
