import { describe, expect, it } from "vitest";
import { normalizarRut } from "./rut";

describe("normalizarRut", () => {
  it("valida y normaliza un RUT con puntos y guion", () => {
    expect(normalizarRut("12.345.678-5")).toBe("12345678-5");
  });

  it("acepta el dígito verificador K", () => {
    expect(normalizarRut("6-K")).toBe("6-K");
  });

  it("rechaza un dígito verificador incorrecto", () => {
    expect(normalizarRut("12.345.678-9")).toBeNull();
  });

  it("rechaza valores vacíos o con caracteres no válidos", () => {
    expect(normalizarRut("")).toBeNull();
    expect(normalizarRut("12.345.ABC-K")).toBeNull();
  });
});
