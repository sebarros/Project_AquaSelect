import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => cleanup());

// Evita que los datos persistidos en localStorage se filtren entre tests.
beforeEach(() => localStorage.clear());
