import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { server } from "../mocks/server";
import { reiniciarMocks } from "../mocks/handlers";

// Backend simulado (MSW) para todas las pruebas. Lo que no esté simulado pasa sin interceptar.
beforeAll(() => server.listen({ onUnhandledRequest: "bypass" }));
afterAll(() => server.close());

// Cada test parte limpio: la app guarda datos en localStorage y la sesión en sessionStorage.
// (Las pruebas del backend corren en entorno "node", donde no existen estos almacenes.)
beforeEach(() => {
  if (typeof localStorage !== "undefined") localStorage.clear();
  if (typeof sessionStorage !== "undefined") sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  reiniciarMocks();
});
