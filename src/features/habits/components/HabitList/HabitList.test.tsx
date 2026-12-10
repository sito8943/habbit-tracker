import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HabitList } from ".";
import { createMockApi } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";

describe("HabitList", () => {
  it("renders without crashing", async () => {
    const { apiManager } = createMockApi({
      habits: [{ id: 1, name: "Read", color: "#3498db" }],
    });

    renderWithProviders(<HabitList />, { apiManager });

    await waitFor(() => expect(screen.getByText("Read")).toBeInTheDocument());
    expect(screen.getByRole("checkbox", { name: "Mark Read as done" })).not.toBeChecked();
    expect(screen.getByText("No streak yet")).toBeInTheDocument();
  });

  it("shows the category chip of a categorized habit only", async () => {
    const { apiManager } = createMockApi({
      categories: [{ id: 1, name: "Health", color: "#2ecc71", icon: "heart-pulse" }],
      habits: [
        { id: 1, name: "Run", color: "#3498db", categoryId: 1 },
        { id: 2, name: "Read", color: "#3498db" },
        { id: 3, name: "Paint", color: "#3498db", categoryId: 99 },
      ],
    });

    renderWithProviders(<HabitList />, { apiManager });

    const chip = await screen.findByText("Health");
    expect(screen.getAllByText("Health")).toHaveLength(1);
    expect(chip.closest("li")).toHaveTextContent("Run");
    expect(screen.getByText("Read").closest("li")).not.toHaveTextContent("Health");
    expect(screen.getByText("Paint").closest("li")).not.toHaveTextContent("Health");
  });
});
