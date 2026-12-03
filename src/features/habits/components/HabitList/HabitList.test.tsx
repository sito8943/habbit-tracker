import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HabitList from "./HabitList";
import { createMockApi } from "../../../../test/mockApi";
import { renderWithProviders } from "../../../../test/renderWithProviders";

describe("HabitList", () => {
  it("renders without crashing", async () => {
    const { apiManager } = createMockApi({
      habits: [{ id: 1, name: "Read", color: "#3498db" }],
    });

    renderWithProviders(<HabitList />, { apiManager });

    await waitFor(() => expect(screen.getByText("Read")).toBeInTheDocument());
    expect(screen.getByRole("checkbox", { name: "Read" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete habit" })).toBeInTheDocument();
  });
});
