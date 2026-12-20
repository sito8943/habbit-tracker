import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import { HabitList } from ".";
import { HabitFrequency, HabitKind } from "@/features/habits/models";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";

const SEED: MockApiSeed = {
  categories: [{ id: 1, name: "Health", color: "#2ecc71", icon: "heart-pulse" }],
  habits: [
    { id: 1, name: "Read", color: "#3498db" },
    { id: 2, name: "Run", color: "#2ecc71", categoryId: 1 },
    { id: 3, name: "Smoking", color: "#e74c3c", kind: HabitKind.Quit },
  ],
};

const renderList = (seed: MockApiSeed = SEED) => {
  const api = createMockApi(seed);
  renderWithProviders(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<HabitList onNewHabit={() => {}} />} />
        <Route path="/habits/:habitId" element={<p>Habit detail page</p>} />
      </Routes>
    </MemoryRouter>,
    { apiManager: api.apiManager }
  );
  return api;
};

const names = (selector: string) =>
  Array.from(document.querySelectorAll(selector)).map((node) => node.textContent);

const gridButton = () => screen.findByRole("button", { name: "Grid view" });

describe("HabitList grid view", () => {
  it("shows the list by default and switches to the grid and back, remembering it", async () => {
    renderList();
    const grid = await gridButton();
    expect(grid).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "List view" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(document.querySelector(".habit-card")).toBeNull();

    fireEvent.click(grid);

    expect(document.querySelector(".habit-row")).toBeNull();
    expect(document.querySelectorAll(".habit-card")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Grid view" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(JSON.parse(localStorage.getItem("habit-list-options") ?? "{}").view).toBe("grid");

    fireEvent.click(screen.getByRole("button", { name: "List view" }));
    expect(document.querySelectorAll(".habit-row")).toHaveLength(3);
    expect(JSON.parse(localStorage.getItem("habit-list-options") ?? "{}").view).toBe("list");
  });

  it("starts in the grid when it was stored, and loads old options without a view", async () => {
    localStorage.setItem("habit-list-options", JSON.stringify({ view: "grid" }));
    renderList();
    await waitFor(() => expect(document.querySelectorAll(".habit-card")).toHaveLength(3));
  });

  it("loads options stored before the view existed as the list", async () => {
    localStorage.setItem(
      "habit-list-options",
      JSON.stringify({ sort: "Name", status: "All", frequencies: [], categories: [] })
    );
    renderList();
    await screen.findByRole("checkbox", { name: "Mark Read as done" });
    expect(document.querySelectorAll(".habit-row")).toHaveLength(3);
    expect(names(".habit-row__name")).toEqual(["Run", "Read", "Smoking"]);
  });

  it("lists the same habits, sections and order as the list", async () => {
    renderList();
    await screen.findByRole("checkbox", { name: "Mark Read as done" });
    const sections = () => names(".habit-list__group-name, .chip, .habit-list__group-count");
    const listNames = names(".habit-row__name");
    const listSections = sections();

    fireEvent.click(await gridButton());

    expect(names(".habit-card__name")).toEqual(listNames);
    expect(sections()).toEqual(listSections);
    expect(document.querySelectorAll(".habit-list__group")).toHaveLength(2);
  });

  it("marks a build habit done by tapping the card, and undoes it", async () => {
    const api = renderList();
    fireEvent.click(await gridButton());

    const card = await screen.findByRole("checkbox", { name: "Mark Read as done" });
    expect(card).toHaveAttribute("aria-checked", "false");
    expect(card.closest("li")).not.toHaveClass("habit-card--done");

    fireEvent.click(card);

    await waitFor(() => expect(card).toHaveAttribute("aria-checked", "true"));
    expect(card.closest("li")).toHaveClass("habit-card--done");
    expect(api.state.logs.filter((log) => !log.deletedAt)).toHaveLength(1);

    fireEvent.click(card);
    await waitFor(() => expect(card).toHaveAttribute("aria-checked", "false"));
  });

  it("logs a relapse on a quit habit card", async () => {
    renderList();
    fireEvent.click(await gridButton());

    const card = await screen.findByRole("checkbox", { name: "Mark a relapse on Smoking" });
    expect(card).toHaveAttribute("aria-checked", "false");
    fireEvent.click(card);

    await waitFor(() => expect(card).toHaveAttribute("aria-checked", "true"));
    expect(card.closest("li")).toHaveClass("habit-card--relapse", "habit-card--done");
  });

  it("opens the details from the card button without toggling it", async () => {
    const api = renderList();
    fireEvent.click(await gridButton());

    const details = await screen.findByRole("button", { name: "Open details of Read" });
    expect(details.closest(".habit-card__toggle")).toBeNull();
    fireEvent.click(details);

    expect(await screen.findByText("Habit detail page")).toBeInTheDocument();
    expect(api.state.logs).toHaveLength(0);
  });

  it("picks the card on focus and on tap", async () => {
    renderList();
    fireEvent.click(await gridButton());

    const run = await screen.findByRole("checkbox", { name: "Mark Run as done" });
    fireEvent.focus(run);
    await waitFor(() => expect(run.closest("li")).toHaveClass("habit-card--selected"));

    const read = screen.getByRole("checkbox", { name: "Mark Read as done" });
    fireEvent.click(read);
    await waitFor(() => expect(read.closest("li")).toHaveClass("habit-card--selected"));
    expect(run.closest("li")).not.toHaveClass("habit-card--selected");
  });

  it("keeps the Other days section as cards", async () => {
    const notToday = 127 & ~(1 << ((new Date().getDay() + 6) % 7));
    renderList({
      habits: [
        { id: 1, name: "Read", color: "#3498db" },
        {
          id: 2,
          name: "Elsewhere",
          color: "#2ecc71",
          frequency: HabitFrequency.Weekdays,
          frequencyValue: notToday,
        },
      ],
    });
    fireEvent.click(await gridButton());

    const heading = await screen.findByText("Other days");
    const others = heading.closest(".habit-list__group") as HTMLElement;
    expect(within(others).getByText("Elsewhere").closest("li")).toHaveClass("habit-card--other");
  });
});
