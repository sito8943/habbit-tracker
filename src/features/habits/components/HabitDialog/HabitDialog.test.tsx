import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HabitDialog from "./HabitDialog";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { today } from "@/features/habits/utils/habits";

const renderDialog = (
  props: Partial<Parameters<typeof HabitDialog>[0]> = {},
  seed?: MockApiSeed
) => {
  const api = createMockApi(seed);
  const onClose = vi.fn();
  renderWithProviders(<HabitDialog open onClose={onClose} {...props} />, {
    apiManager: api.apiManager,
  });
  return { ...api, onClose };
};

describe("HabitDialog", () => {
  it("does not complain about a blank name while typing, only on blur or submit", async () => {
    const { requests } = renderDialog();

    const name = await screen.findByLabelText("Name");
    const save = screen.getByRole("button", { name: "Save habit" });
    expect(save).toBeEnabled();
    fireEvent.change(name, { target: { value: "  " } });
    expect(screen.queryByText("Enter a name.")).not.toBeInTheDocument();

    fireEvent.blur(name);
    expect(screen.getByText("Enter a name.")).toBeInTheDocument();
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription(/Enter a name/);

    fireEvent.change(name, { target: { value: "Read" } });
    expect(screen.queryByText("Enter a name.")).not.toBeInTheDocument();
    expect(name).not.toHaveAttribute("aria-invalid");
    expect(requests.some((request) => request.path === "/habits/batch")).toBe(false);
  });

  it("a blank submit shows the error at the top and the field, and keeps the other values", async () => {
    const { requests, onClose } = renderDialog();

    fireEvent.change(await screen.findByLabelText("Goal (optional)"), { target: { value: "50" } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Check the highlighted fields and try again.");
    expect(screen.getByText("Enter a name.")).toBeInTheDocument();
    expect(screen.getByLabelText("Goal (optional)")).toHaveValue(50);
    expect(onClose).not.toHaveBeenCalled();
    expect(requests.some((request) => request.path === "/habits/batch")).toBe(false);
  });

  it("moves focus to the first invalid field after a failed submit", async () => {
    renderDialog();

    fireEvent.change(await screen.findByLabelText("Goal (optional)"), { target: { value: "50" } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    await screen.findByRole("alert");
    expect(screen.getByLabelText("Name")).toHaveFocus();

    // Rejected again: focus comes back to the field even after the user moved away
    screen.getByLabelText("Goal (optional)").focus();
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));
    await waitFor(() => expect(screen.getByLabelText("Name")).toHaveFocus());
  });

  it("creates a habit with the defaults: red, every day, starting today", async () => {
    const { requests, onClose } = renderDialog();

    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: " Read book " } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    const create = requests.find((request) => request.path === "/habits/batch");
    expect(create?.method).toBe("POST");
    expect(create?.body).toEqual([
      {
        clientId: expect.any(String),
        name: "Read book",
        color: "#e74c3c",
        kind: "build",
        frequency: "daily",
        frequencyValue: 1,
        startDate: today(),
      },
    ]);
  });

  it("sends the picked colour, weekdays, time and goal", async () => {
    const { requests, onClose } = renderDialog();

    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Gym" } });
    fireEvent.click(screen.getByRole("radio", { name: "Purple" }));
    expect(screen.getByRole("radio", { name: "Purple" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Blue" })).toHaveAttribute("aria-checked", "false");
    fireEvent.click(screen.getByRole("button", { name: "Some weekdays" }));
    // Monday to Friday by default; drop Friday, add Sunday
    fireEvent.click(screen.getByRole("button", { name: "Friday" }));
    fireEvent.click(screen.getByRole("button", { name: "Sunday" }));
    fireEvent.change(screen.getByLabelText("Time (optional)"), { target: { value: "07:30" } });
    fireEvent.change(screen.getByLabelText("Goal (optional)"), { target: { value: "100" } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(requests.find((request) => request.path === "/habits/batch")?.body).toEqual([
      expect.objectContaining({
        color: "#9b59b6",
        frequency: "weekdays",
        frequencyValue: 0b1001111,
        time: "07:30",
        goal: 100,
      }),
    ]);
  });

  it("needs at least one weekday", async () => {
    renderDialog();

    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Gym" } });
    fireEvent.click(screen.getByRole("button", { name: "Some weekdays" }));
    for (const day of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]) {
      fireEvent.click(screen.getByRole("button", { name: day }));
    }

    expect(screen.getByText("Pick at least one day.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));
    expect(await screen.findByText("Check the highlighted fields and try again.")).toBeVisible();
  });

  it.each([
    ["Every few days", "Repeat every N days", "interval", 2, "5", 5],
    ["Times per week", "Times per week", "week", 3, "4", 4],
    ["Times per month", "Times per month", "month", 10, "12", 12],
  ])("%s takes a number", async (chip, label, frequency, initial, typed, expected) => {
    const { requests, onClose } = renderDialog();

    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Walk" } });
    fireEvent.click(screen.getByRole("button", { name: chip }));
    const input = screen.getByLabelText(label);
    expect(input).toHaveValue(initial);
    fireEvent.change(input, { target: { value: typed } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(requests.find((request) => request.path === "/habits/batch")?.body).toEqual([
      expect.objectContaining({ frequency, frequencyValue: expected }),
    ]);
  });

  it("blocks a number out of range", async () => {
    const { onClose, requests } = renderDialog();

    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Walk" } });
    fireEvent.click(screen.getByRole("button", { name: "Times per week" }));
    fireEvent.change(screen.getByLabelText("Times per week"), { target: { value: "9" } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    // The browser's own range check stops the submit with its message at the field
    expect(screen.getByLabelText("Times per week")).toBeInvalid();
    expect(onClose).not.toHaveBeenCalled();
    expect(requests.some((request) => request.path === "/habits/batch")).toBe(false);
  });

  it("edits a habit: prefilled, saved with PATCH, start date untouched", async () => {
    const api = createMockApi({
      habits: [
        {
          id: 1,
          name: "Read",
          color: "#2ecc71",
          frequency: "week",
          frequencyValue: 4,
          startDate: "2026-01-01",
          goal: 30,
        },
      ],
    });
    const onClose = vi.fn();
    const habit = { ...api.state.habits[0] };
    renderWithProviders(<HabitDialog open habit={habit} onClose={onClose} />, {
      apiManager: api.apiManager,
    });

    const dialog = await screen.findByRole("dialog", { name: "Edit habit" });
    expect(within(dialog).getByLabelText("Name")).toHaveValue("Read");
    expect(within(dialog).getByRole("radio", { name: "Green" })).toHaveAttribute(
      "aria-checked",
      "true"
    );
    expect(within(dialog).getByRole("button", { name: "Times per week" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(within(dialog).getByLabelText("Times per week")).toHaveValue(4);
    expect(within(dialog).getByLabelText("Goal (optional)")).toHaveValue(30);

    fireEvent.change(within(dialog).getByLabelText("Name"), { target: { value: "Read more" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Every day" }));
    fireEvent.change(within(dialog).getByLabelText("Goal (optional)"), { target: { value: "" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save habit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    const patch = api.requests.find((request) => request.method === "PATCH");
    expect(patch?.path).toBe("/habits/batch");
    expect(api.state.habits[0]).toMatchObject({
      name: "Read more",
      frequency: "daily",
      frequencyValue: 1,
      startDate: "2026-01-01",
    });
    expect(api.state.habits[0].goal).toBeUndefined();
  });

  describe("icon", () => {
    const seedHabit = { id: 5, name: "Read", color: "#2ecc71", startDate: "2026-01-01" };

    const renderEdit = (extra: Record<string, unknown> = {}) => {
      const api = createMockApi({ habits: [{ ...seedHabit, ...extra }] });
      const onClose = vi.fn();
      renderWithProviders(
        <HabitDialog open habit={{ ...api.state.habits[0] }} onClose={onClose} />,
        { apiManager: api.apiManager }
      );
      return { ...api, onClose };
    };

    it("creates a habit with the picked icon", async () => {
      const { requests, onClose } = renderDialog();

      fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Gym" } });
      expect(screen.getByRole("radio", { name: "No icon, use the initial" })).toHaveAttribute(
        "aria-checked",
        "true"
      );
      fireEvent.click(screen.getByRole("radio", { name: "dumbbell" }));
      fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(requests.find((request) => request.path === "/habits/batch")?.body).toEqual([
        expect.objectContaining({ name: "Gym", icon: "dumbbell" }),
      ]);
    });

    it("prefills the icon and changes it", async () => {
      const { state, onClose } = renderEdit({ icon: "book-open" });

      expect(await screen.findByRole("radio", { name: "book open" })).toHaveAttribute(
        "aria-checked",
        "true"
      );
      fireEvent.click(screen.getByRole("radio", { name: "brain" }));
      fireEvent.click(screen.getByRole("button", { name: "Save habit" }));
      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(state.habits[0].icon).toBe("brain");
    });

    it("clears the icon with the default", async () => {
      const { requests, state, onClose } = renderEdit({ icon: "book-open" });

      fireEvent.click(await screen.findByRole("radio", { name: "No icon, use the initial" }));
      fireEvent.click(screen.getByRole("button", { name: "Save habit" }));
      await waitFor(() => expect(onClose).toHaveBeenCalled());
      const patches = requests.filter((request) => request.method === "PATCH");
      expect(patches.at(-1)?.body).toEqual([expect.objectContaining({ icon: null })]);
      expect(state.habits[0].icon).toBeUndefined();
    });

    it("keeps an icon name this app does not know", async () => {
      const { state, onClose } = renderEdit({ icon: "some-future-icon" });

      await screen.findByRole("dialog", { name: "Edit habit" });
      expect(screen.queryByRole("radio", { checked: true, name: /icon/i })).toBeNull();
      fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Read more" } });
      fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(state.habits[0]).toMatchObject({ name: "Read more", icon: "some-future-icon" });
    });
  });

  it("stays open and shows the error when saving fails", async () => {
    const { fetchFn, onClose } = renderDialog();
    fetchFn.mockImplementation(async (_input, init) =>
      init?.method === "POST"
        ? new Response(JSON.stringify({ message: "Name is taken" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          })
        : new Response(
            JSON.stringify({ items: [], page: 0, size: 500, totalItems: 0, totalPages: 1 }),
            {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }
          )
    );

    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Read" } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/name is taken/i);
    expect(onClose).not.toHaveBeenCalled();
    // Typed values stay, and the error is the first thing in the dialog
    expect(screen.getByLabelText("Name")).toHaveValue("Read");
    const dialog = screen.getByRole("dialog");
    expect(
      screen.getByRole("alert").compareDocumentPosition(screen.getByLabelText("Name")) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(dialog).toContainElement(screen.getByRole("alert"));
  });

  describe("category", () => {
    const categories = [
      { id: 1, name: "Health", color: "#2ecc71", icon: "heart-pulse" },
      { id: 2, name: "Work", color: "#3498db" },
    ];
    const seedHabit = { id: 5, name: "Read", color: "#2ecc71", startDate: "2026-01-01" };

    const renderEdit = (categoryId?: number) => {
      const api = createMockApi({ categories, habits: [{ ...seedHabit, categoryId }] });
      const onClose = vi.fn();
      renderWithProviders(
        <HabitDialog open habit={{ ...api.state.habits[0] }} onClose={onClose} />,
        {
          apiManager: api.apiManager,
        }
      );
      return { ...api, onClose };
    };

    it("picks a category and sends it on create; none leaves it out", async () => {
      const api = createMockApi({ categories });
      const onClose = vi.fn();
      renderWithProviders(<HabitDialog open onClose={onClose} />, { apiManager: api.apiManager });

      const group = await screen.findByRole("radiogroup", { name: "Category" });
      await within(group).findByRole("radio", { name: "Work" });
      const none = within(group).getByRole("radio", { name: "No category" });
      expect(none).toHaveAttribute("aria-checked", "true");
      expect(
        within(group)
          .getAllByRole("radio")
          .map((radio) => radio.textContent)
      ).toEqual(["No category", "Health", "Work"]);

      fireEvent.click(await within(group).findByRole("radio", { name: "Work" }));
      expect(within(group).getByRole("radio", { name: "Work" })).toHaveAttribute(
        "aria-checked",
        "true"
      );
      expect(none).toHaveAttribute("aria-checked", "false");
      fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Plan" } });
      fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(api.requests.find((request) => request.path === "/habits/batch")?.body).toEqual([
        expect.objectContaining({ categoryId: 2 }),
      ]);
    });

    it("prefills the habit's category and saves a changed one", async () => {
      const { requests, onClose } = renderEdit(1);

      const health = await screen.findByRole("radio", { name: "Health" });
      expect(health).toHaveAttribute("aria-checked", "true");
      fireEvent.click(screen.getByRole("radio", { name: "Work" }));
      fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(requests.find((request) => request.method === "PATCH")?.body).toEqual([
        expect.objectContaining({ id: 5, categoryId: 2 }),
      ]);
    });

    it("keeps the category when nothing changes", async () => {
      const { requests, onClose } = renderEdit(1);

      await screen.findByRole("radio", { name: "Health" });
      fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(requests.find((request) => request.method === "PATCH")?.body).toEqual([
        expect.objectContaining({ categoryId: 1 }),
      ]);
    });

    it("sends categoryId null when cleared with No category", async () => {
      const { requests, onClose, state } = renderEdit(1);

      await screen.findByRole("radio", { name: "Health" });
      fireEvent.click(screen.getByRole("radio", { name: "No category" }));
      expect(screen.getByRole("radio", { name: "Health" })).toHaveAttribute(
        "aria-checked",
        "false"
      );
      fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

      await waitFor(() => expect(onClose).toHaveBeenCalled());
      const patch = requests.find((request) => request.method === "PATCH");
      expect(patch?.body).toEqual([expect.objectContaining({ id: 5, categoryId: null })]);
      expect(state.habits[0].categoryId).toBeNull();
    });

    it("treats a deleted category as none and drops it on save", async () => {
      const api = createMockApi({ categories, habits: [{ ...seedHabit, categoryId: 99 }] });
      const onClose = vi.fn();
      renderWithProviders(
        <HabitDialog open habit={{ ...api.state.habits[0] }} onClose={onClose} />,
        {
          apiManager: api.apiManager,
        }
      );

      await screen.findByRole("radio", { name: "Health" });
      expect(screen.getByRole("radio", { name: "No category" })).toHaveAttribute(
        "aria-checked",
        "true"
      );
      fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(api.requests.find((request) => request.method === "PATCH")?.body).toEqual([
        expect.objectContaining({ categoryId: null }),
      ]);
    });

    it("hints that there are no categories yet", async () => {
      renderDialog();
      expect(await screen.findByText(/No categories yet/)).toBeInTheDocument();
    });
  });

  it("picks Do or Quit; Quit hides the frequency and is sent as daily", async () => {
    const { requests, onClose } = renderDialog();

    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Smoking" } });
    const build = screen.getByRole("radio", { name: "Do" });
    expect(build).toHaveAttribute("aria-checked", "true");
    expect(
      screen.getByText("Something you want to do. Mark it when you do it.")
    ).toBeInTheDocument();
    // Weekdays picked first: Quit must still send daily
    fireEvent.click(screen.getByRole("button", { name: "Every few days" }));

    fireEvent.click(screen.getByRole("radio", { name: "Quit" }));
    expect(screen.getByRole("radio", { name: "Quit" })).toHaveAttribute("aria-checked", "true");
    expect(
      screen.getByText(
        "Something you want to stop. Every day counts as clean unless you mark a relapse."
      )
    ).toBeInTheDocument();
    expect(screen.queryByText("Frequency")).not.toBeInTheDocument();
    expect(screen.getByText("Days in a row without it.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Goal (optional)"), { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(requests.find((request) => request.path === "/habits/batch")?.body).toEqual([
      expect.objectContaining({
        kind: "quit",
        frequency: "daily",
        frequencyValue: 1,
        goal: 30,
      }),
    ]);
  });

  it("opens a quit habit with Quit picked and lets the kind change", async () => {
    const habit = {
      id: 4,
      clientId: "habit-4",
      name: "Sugar",
      color: "#e74c3c",
      kind: "quit",
      frequency: "daily",
      frequencyValue: 1,
      startDate: "2026-01-01",
      createdAt: "2026-01-01T00:00:00.000000Z",
      updatedAt: "2026-01-01T00:00:00.000000Z",
    } as const;
    const { requests, onClose } = renderDialog({ habit }, { habits: [habit] });

    expect(await screen.findByRole("radio", { name: "Quit" })).toHaveAttribute(
      "aria-checked",
      "true"
    );
    fireEvent.click(screen.getByRole("radio", { name: "Do" }));
    expect(screen.getByText("Frequency")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(requests.find((request) => request.path === "/habits/batch")?.method).toBe("PATCH");
    expect(requests.find((request) => request.path === "/habits/batch")?.body).toEqual([
      expect.objectContaining({ id: 4, kind: "build", frequency: "daily" }),
    ]);
  });
});
