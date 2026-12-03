import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HabitForm from "./HabitForm";
import { COLORS } from "../../../../shared/utils/constants";
import { createMockApi } from "../../../../test/mockApi";
import { renderWithProviders } from "../../../../test/renderWithProviders";
import { today } from "../../utils/habits";

describe("HabitForm", () => {
  it("creates a daily build habit starting today with the chosen name and color", async () => {
    const { apiManager, requests } = createMockApi();

    renderWithProviders(<HabitForm />, { apiManager });

    fireEvent.change(screen.getByPlaceholderText("New habit..."), {
      target: { value: "Read book" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    await waitFor(() => {
      expect(requests.find((request) => request.path === "/habits/batch")).toBeDefined();
    });

    const create = requests.find((request) => request.path === "/habits/batch");
    expect(create?.method).toBe("POST");
    expect(create?.authorization).toMatch(/^Bearer /);
    expect(create?.body).toEqual([
      {
        clientId: expect.any(String),
        name: "Read book",
        color: COLORS[0],
        kind: "build",
        frequency: "daily",
        frequencyValue: 0,
        startDate: today(),
      },
    ]);
  });
});
