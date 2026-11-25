import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import VacanciesPage from "./VacanciesPage";

describe("VacanciesPage", () => {
  it("muestra el campo de cupos al crear una vacante", async () => {
    const user = userEvent.setup();
    render(<VacanciesPage vacantes={[]} onSave={vi.fn()} onDelete={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: /nueva vacante/i }));

    expect(screen.getByLabelText(/cupos disponibles/i)).toHaveValue(1);
    expect(screen.getByLabelText(/cupos disponibles/i)).toHaveAttribute("min", "1");
  });
});
