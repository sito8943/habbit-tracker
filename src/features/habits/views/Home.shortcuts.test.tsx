import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import Home from "./Home";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { HabitFrequency, HabitKind } from "@/features/habits/models";

const SEED: MockApiSeed = {
  habits: [
    { id: 1, name: "Read", color: "#3498db" },
    { id: 2, name: "Workout", color: "#2ecc71" },
    { id: 3, name: "Smoking", color: "#e74c3c", kind: HabitKind.Quit },
  ],
};

const renderHome = (seed: MockApiSeed = SEED) => {
  const api = createMockApi(seed);
  renderWithProviders(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/habits/:habitId" element={<p>Habit detail page</p>} />
      </Routes>
    </MemoryRouter>,
    { apiManager: api.apiManager }
  );
  return api;
};

const ready = async () => {
  await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 });
};

/** Key down like a browser: space/Enter on a button also click it unless the key was prevented */
const press = (key: string, init: KeyboardEventInit = {}, target: Element = document.body) => {
  const notPrevented = fireEvent.keyDown(target, { key, ...init });
  if (notPrevented && (key === " " || key === "Enter") && target instanceof HTMLButtonElement) {
    fireEvent.click(target);
  }
};

const rowBody = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}`) });

describe("Today keyboard shortcuts", () => {
  it("moves focus through the rows with j/k and the arrows, staying in the list", async () => {
    renderHome();
    await ready();

    press("j");
    expect(rowBody("Read")).toHaveFocus();
    press("j");
    expect(rowBody("Workout")).toHaveFocus();
    press("ArrowDown");
    expect(rowBody("Smoking")).toHaveFocus();
    press("j");
    expect(rowBody("Smoking")).toHaveFocus();
    press("k");
    expect(rowBody("Workout")).toHaveFocus();
    press("ArrowUp");
    expect(rowBody("Read")).toHaveFocus();
    press("k");
    expect(rowBody("Read")).toHaveFocus();
  });

  it("picks the row it lands on, so the side card follows", async () => {
    renderHome();
    await ready();

    press("j");
    press("j");

    expect(rowBody("Workout")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("complementary", { name: "Selected habit" })).toHaveTextContent(
      "Workout"
    );
  });

  it("includes the Other days rows after the due ones", async () => {
    const notToday = 127 & ~(1 << ((new Date().getDay() + 6) % 7));
    renderHome({
      habits: [
        { id: 1, name: "Read", color: "#3498db" },
        {
          id: 2,
          name: "Other day habit",
          color: "#2ecc71",
          frequency: HabitFrequency.Weekdays,
          frequencyValue: notToday,
        },
      ],
    });
    await ready();
    expect(screen.getByText("Other days")).toBeInTheDocument();

    press("j");
    press("j");

    expect(rowBody("Other day habit")).toHaveFocus();
  });

  it("toggles the focused row with space and x", async () => {
    renderHome();
    await ready();

    press("j");
    press(" ", {}, rowBody("Read"));
    await waitFor(() =>
      expect(screen.getByRole("checkbox", { name: "Mark Read as done" })).toBeChecked()
    );
    press("x", {}, rowBody("Read"));
    await waitFor(() =>
      expect(screen.getByRole("checkbox", { name: "Mark Read as done" })).not.toBeChecked()
    );
  });

  it("logs a relapse on a quit habit with the same key", async () => {
    renderHome();
    await ready();

    press("j");
    press("j");
    press("j");
    expect(rowBody("Smoking")).toHaveFocus();
    press("x");

    await waitFor(() =>
      expect(screen.getByRole("checkbox", { name: "Mark a relapse on Smoking" })).toBeChecked()
    );
  });

  it("toggles once when space hits a focused check button", async () => {
    const api = renderHome();
    await ready();
    const check = screen.getByRole("checkbox", { name: "Mark Read as done" });
    check.focus();

    press(" ", {}, check);

    await waitFor(() => expect(check).toBeChecked());
    await waitFor(() => expect(api.state.logs.filter((log) => !log.deletedAt)).toHaveLength(1));
    expect(api.state.logs).toHaveLength(1);
  });

  it("opens the details of the focused row with Enter", async () => {
    renderHome();
    await ready();

    press("j");
    press("Enter", {}, rowBody("Read"));

    expect(await screen.findByText("Habit detail page")).toBeInTheDocument();
  });

  it("opens the new habit dialog with n", async () => {
    renderHome();
    await ready();

    press("n");

    const dialog = await screen.findByRole("dialog", { name: "New habit" });
    expect(within(dialog).getByLabelText("Name")).toBeInTheDocument();
  });

  it.each([
    ["Ctrl", { ctrlKey: true }],
    ["⌘", { metaKey: true }],
  ])("opens the help dialog with %s+/, even while typing", async (_, modifier) => {
    renderHome();
    await ready();
    const field = document.createElement("input");
    document.body.appendChild(field);
    field.focus();

    press("/", modifier, field);
    expect(await screen.findByRole("dialog", { name: "Keyboard shortcuts" })).toBeInTheDocument();
    field.remove();
  });

  it("opens the help dialog with ? and from its button", async () => {
    renderHome();
    await ready();

    press("?", { shiftKey: true });
    const dialog = await screen.findByRole("dialog", { name: "Keyboard shortcuts" });
    expect(dialog.querySelectorAll("kbd").length).toBeGreaterThan(5);
    expect(within(dialog).getByText("Open details")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Keyboard shortcuts" })).not.toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole("button", { name: "Keyboard shortcuts" }));
    expect(await screen.findByRole("dialog", { name: "Keyboard shortcuts" })).toBeInTheDocument();
  });

  it("ignores the keys while typing in a field", async () => {
    renderHome();
    await ready();
    press("n");
    const dialog = await screen.findByRole("dialog", { name: "New habit" });
    const name = within(dialog).getByLabelText("Name");

    press("j", {}, name);
    press("x", {}, name);

    expect(rowBody("Read")).not.toHaveFocus();
    expect(screen.getByRole("checkbox", { name: "Mark Read as done" })).not.toBeChecked();
  });

  it("ignores a key with ctrl, meta or alt, and shift unless it is ?", async () => {
    renderHome();
    await ready();

    press("j", { ctrlKey: true });
    press("j", { metaKey: true });
    press("j", { altKey: true });
    press("j", { shiftKey: true });
    press("n", { metaKey: true });

    expect(rowBody("Read")).not.toHaveFocus();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("ignores the keys while a dialog is open", async () => {
    renderHome();
    await ready();
    press("n");
    await screen.findByRole("dialog", { name: "New habit" });

    press("j");
    press("?", { shiftKey: true });

    expect(rowBody("Read")).not.toHaveFocus();
    expect(screen.queryByRole("dialog", { name: "Keyboard shortcuts" })).not.toBeInTheDocument();
  });

  it("ignores the keys while the list options menu is open", async () => {
    renderHome();
    await ready();
    fireEvent.click(screen.getByRole("button", { name: /list options|sort|options/i }));
    await screen.findByRole("menu");

    press("j");
    press("n");

    expect(rowBody("Read")).not.toHaveFocus();
    expect(screen.queryByRole("dialog", { name: "New habit" })).not.toBeInTheDocument();
  });

  it("stops listening when Today unmounts", async () => {
    const api = createMockApi(SEED);
    const { unmount } = renderWithProviders(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
      { apiManager: api.apiManager }
    );
    await ready();
    unmount();

    press("n");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Today keyboard shortcuts in the grid", () => {
  const card = (name: string) => screen.getByRole("checkbox", { name });

  const renderGrid = async () => {
    localStorage.setItem("habit-list-options", JSON.stringify({ view: "grid" }));
    const api = renderHome();
    await ready();
    expect(document.querySelectorAll(".habit-card")).toHaveLength(3);
    return api;
  };

  it("moves focus between the cards, picking each without toggling it", async () => {
    const api = await renderGrid();

    press("j");
    expect(card("Mark Read as done")).toHaveFocus();
    press("ArrowDown");
    expect(card("Mark Workout as done")).toHaveFocus();
    await waitFor(() =>
      expect(screen.getByRole("complementary", { name: "Selected habit" })).toHaveTextContent(
        "Workout"
      )
    );
    press("j");
    press("j");
    expect(card("Mark a relapse on Smoking")).toHaveFocus();
    press("k");
    press("ArrowUp");
    press("k");
    expect(card("Mark Read as done")).toHaveFocus();
    expect(api.state.logs).toHaveLength(0);
    expect(card("Mark Read as done")).toHaveAttribute("aria-checked", "false");
  });

  it("toggles the focused card once with space, and with x", async () => {
    const api = await renderGrid();
    press("j");
    const read = card("Mark Read as done");

    // Like a browser: space clicks on key up unless the key down was handled
    press(" ", {}, read);
    fireEvent.keyUp(read, { key: " " });
    await waitFor(() => expect(read).toHaveAttribute("aria-checked", "true"));
    expect(api.state.logs.filter((log) => !log.deletedAt)).toHaveLength(1);

    press("x", {}, read);
    await waitFor(() => expect(read).toHaveAttribute("aria-checked", "false"));
  });

  it("logs a relapse on a quit card with x", async () => {
    await renderGrid();
    press("j");
    press("j");
    press("j");
    expect(card("Mark a relapse on Smoking")).toHaveFocus();
    press("x");
    await waitFor(() =>
      expect(card("Mark a relapse on Smoking")).toHaveAttribute("aria-checked", "true")
    );
  });

  it("opens the details of the focused card with Enter, without toggling it", async () => {
    const api = await renderGrid();
    press("j");

    press("Enter", {}, card("Mark Read as done"));

    expect(await screen.findByText("Habit detail page")).toBeInTheDocument();
    expect(api.state.logs).toHaveLength(0);
  });
});
