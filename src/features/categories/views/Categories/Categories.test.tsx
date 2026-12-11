import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import i18n from "@/i18n";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import Categories from "./Categories";

const renderCategories = (
  seed?: MockApiSeed,
  account?: Parameters<typeof renderWithProviders>[1]
) => {
  const api = createMockApi(seed);
  renderWithProviders(
    <MemoryRouter initialEntries={["/categories"]}>
      <Routes>
        <Route path="/categories" element={<Categories />} />
      </Routes>
    </MemoryRouter>,
    { apiManager: api.apiManager, ...account }
  );
  return api;
};

const WAIT = { timeout: 10_000 };

describe("Categories view", () => {
  it("lists categories with their habit count and hides deleted ones", async () => {
    renderCategories({
      categories: [
        { id: 1, name: "Gym", color: "#e74c3c" },
        { id: 2, name: "Gone", color: "#2ecc71", deletedAt: "2026-02-01T00:00:00.000000Z" },
      ],
      habits: [
        { id: 1, name: "Run", color: "#3498db", categoryId: 1 },
        { id: 2, name: "Lift", color: "#3498db", categoryId: 1 },
      ],
    });

    expect(await screen.findByRole("button", { name: "Edit Gym" }, WAIT)).toBeInTheDocument();
    expect(screen.getByText("2 habits")).toBeInTheDocument();
    expect(screen.queryByText("Gone")).not.toBeInTheDocument();
  });

  it("has a back link", async () => {
    renderCategories();

    expect(await screen.findByRole("button", { name: "Back" })).toBeInTheDocument();
  });

  it("shows the empty hint and every suggestion when there are no categories", async () => {
    renderCategories();

    expect(await screen.findByText(/No categories yet/, {}, WAIT)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add Health" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add Social" })).toBeInTheDocument();
  });

  it("adds a suggestion with its key, color and icon, then stops suggesting it", async () => {
    const { requests, state } = renderCategories();

    fireEvent.click(await screen.findByRole("button", { name: "Add Fitness" }, WAIT));

    expect(await screen.findByRole("button", { name: "Edit Fitness" }, WAIT)).toBeInTheDocument();
    expect(requests.find((request) => request.path === "/categories/batch")?.body).toEqual([
      {
        clientId: expect.any(String),
        name: "Fitness",
        color: "#f39c12",
        icon: "dumbbell",
        prefabKey: "fitness",
      },
    ]);
    expect(state.categories).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Add Fitness" })).not.toBeInTheDocument();
  });

  it("opens the new category dialog from the floating button, not from the header", async () => {
    renderCategories();

    const fab = await screen.findByRole("button", { name: "New category" }, WAIT);
    expect(fab).toHaveClass("fab");
    expect(screen.getAllByRole("button", { name: "New category" })).toHaveLength(1);
    expect(screen.getByRole("banner")).not.toContainElement(fab);

    fireEvent.click(fab);

    expect(await screen.findByRole("dialog", { name: "New category" })).toBeInTheDocument();
  });

  it("creates a category from the dialog", async () => {
    const { requests, state } = renderCategories();

    fireEvent.click(await screen.findByRole("button", { name: "New category" }, WAIT));
    const dialog = await screen.findByRole("dialog", { name: "New category" });
    const save = within(dialog).getByRole("button", { name: "Save category" });
    expect(save).toBeDisabled();

    fireEvent.change(within(dialog).getByLabelText("Name"), { target: { value: "  Reading  " } });
    fireEvent.click(within(dialog).getByRole("radio", { name: "Blue" }));
    fireEvent.click(save);

    expect(await screen.findByRole("button", { name: "Edit Reading" }, WAIT)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(state.categories[0]).toMatchObject({ name: "Reading", color: "#3498db" });
    expect(requests.find((request) => request.path === "/categories/batch")?.method).toBe("POST");
  });

  it("edits a category with PATCH and keeps its icon", async () => {
    const { requests, state } = renderCategories({
      categories: [{ id: 1, name: "Gym", color: "#e74c3c", icon: "dumbbell" }],
    });

    fireEvent.click(await screen.findByRole("button", { name: "Edit Gym" }, WAIT));
    const dialog = await screen.findByRole("dialog", { name: "Edit category" });
    const name = within(dialog).getByLabelText("Name");
    expect(name).toHaveValue("Gym");
    fireEvent.change(name, { target: { value: "Strength" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save category" }));

    expect(await screen.findByRole("button", { name: "Edit Strength" }, WAIT)).toBeInTheDocument();
    expect(requests.find((request) => request.method === "PATCH")?.path).toBe("/categories/batch");
    expect(state.categories[0]).toMatchObject({ name: "Strength", icon: "dumbbell" });
  });

  it("shows a suggestion in the current language and follows a language change", async () => {
    renderCategories({
      categories: [{ id: 1, name: "Health", color: "#e74c3c", prefabKey: "health" }],
    });

    expect(await screen.findByRole("button", { name: "Edit Health" }, WAIT)).toBeInTheDocument();
    await i18n.changeLanguage("es");
    expect(await screen.findByRole("button", { name: "Editar Salud" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Añadir Salud" })).not.toBeInTheDocument();
  });

  it("asks before deleting and leaves its habits without a category", async () => {
    const { requests, state } = renderCategories({
      categories: [
        { id: 1, name: "Gym", color: "#e74c3c" },
        { id: 2, name: "Home", color: "#2ecc71" },
      ],
      habits: [
        { id: 1, name: "Run", color: "#3498db", categoryId: 1 },
        { id: 2, name: "Tidy", color: "#3498db", categoryId: 2 },
      ],
    });

    fireEvent.click(await screen.findByRole("button", { name: "Delete Gym" }, WAIT));
    const dialog = await screen.findByRole("dialog", { name: "Delete “Gym”?" });
    expect(within(dialog).getByText("Its habits stay, without a category.")).toBeInTheDocument();
    expect(state.categories.every((category) => category.deletedAt === undefined)).toBe(true);

    fireEvent.click(within(dialog).getByRole("button", { name: "Delete category" }));

    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Edit Gym" })).not.toBeInTheDocument()
    );
    expect(requests.find((request) => request.method === "DELETE")).toMatchObject({
      path: "/categories",
      body: [1],
    });
    expect(state.habits.find((habit) => habit.id === 1)?.categoryId).toBeUndefined();
    expect(state.habits.find((habit) => habit.id === 2)?.categoryId).toBe(2);
    // The habits query was refetched, so the other category still counts its habit
    expect(await screen.findByText("1 habit")).toBeInTheDocument();
  });

  it("keeps the category when the delete is cancelled", async () => {
    const { state } = renderCategories({ categories: [{ id: 1, name: "Gym", color: "#e74c3c" }] });

    fireEvent.click(await screen.findByRole("button", { name: "Delete Gym" }, WAIT));
    const dialog = await screen.findByRole("dialog", { name: "Delete “Gym”?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(state.categories[0].deletedAt).toBeUndefined();
  });

  it("works in guest mode against browser storage and clears the category from habits", async () => {
    localStorage.setItem(
      "focus_habit_guest_data",
      JSON.stringify({
        categories: [
          {
            id: 1,
            clientId: "c",
            name: "Gym",
            color: "#e74c3c",
            createdAt: "x",
            updatedAt: "x",
          },
        ],
        habits: [
          {
            id: 2,
            clientId: "h",
            name: "Run",
            color: "#3498db",
            kind: "build",
            frequency: "daily",
            frequencyValue: 0,
            startDate: "2026-01-01",
            categoryId: 1,
            createdAt: "x",
            updatedAt: "x",
          },
        ],
        logs: [],
        nextId: 3,
      })
    );
    const api = renderCategories(undefined, { account: { guest: true } });

    expect(await screen.findByText("1 habit", {}, WAIT)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete Gym" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete “Gym”?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete category" }));

    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Edit Gym" })).not.toBeInTheDocument()
    );
    const stored = JSON.parse(localStorage.getItem("focus_habit_guest_data") ?? "{}");
    expect(stored.categories).toEqual([]);
    expect(stored.habits[0].categoryId).toBeUndefined();
    expect(api.requests).toHaveLength(0);
  });
});
