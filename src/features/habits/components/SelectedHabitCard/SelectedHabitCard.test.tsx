import { screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { HabitList } from "@/features/habits/components/HabitList";
import { createMockApi } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import SelectedHabitCard from "./SelectedHabitCard";

describe("SelectedHabitCard", () => {
  it("shows the icon of the selected habit", async () => {
    const { apiManager } = createMockApi({
      habits: [{ id: 1, name: "Gym", color: "#3498db", icon: "dumbbell" }],
    });

    renderWithProviders(
      <MemoryRouter>
        <HabitList onNewHabit={() => {}} />
        <SelectedHabitCard />
      </MemoryRouter>,
      { apiManager }
    );

    const card = await screen.findByRole("complementary");
    await waitFor(() =>
      expect(card.querySelector(".habit-tile svg")).toHaveAttribute("data-icon", "dumbbell")
    );
  });
});
