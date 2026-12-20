import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMockApi } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { GUEST_DATA_STORAGE_KEY } from "@/features/habits/entities/guest";
import DataSettings from "./DataSettings";

const GUEST = { account: { guest: true } };

const backupFile = (overrides: Record<string, unknown> = {}) =>
  JSON.stringify({
    app: "focus-habit",
    version: 1,
    exportedAt: "2026-02-03T04:05:06.000Z",
    habits: [
      {
        id: 1,
        clientId: "h-1",
        name: "Read",
        color: "#112233",
        kind: "build",
        frequency: "daily",
        frequencyValue: 1,
        startDate: "2026-01-01",
        categoryId: 5,
      },
    ],
    logs: [{ id: 2, clientId: "l-2", habitId: 1, logDate: "2026-01-02" }],
    categories: [{ id: 5, clientId: "c-5", name: "Mind", color: "#9b59b6" }],
    ...overrides,
  });

const pickFile = (content: string) => {
  const file = new File([content], "backup.json", { type: "application/json" });
  fireEvent.change(screen.getByLabelText("Backup file"), { target: { files: [file] } });
};

const readBlob = (blob: Blob) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(blob);
  });

const guestData = () =>
  JSON.parse(localStorage.getItem(GUEST_DATA_STORAGE_KEY) ?? "null") as {
    habits: { name: string; categoryId?: number }[];
    logs: unknown[];
    categories: { name: string }[];
  } | null;

describe("DataSettings", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("export", () => {
    it("downloads focus-habit-YYYY-MM-DD.json with the guest data", async () => {
      localStorage.setItem(
        GUEST_DATA_STORAGE_KEY,
        JSON.stringify({
          categories: [],
          habits: [
            {
              id: 1,
              clientId: "h-1",
              name: "Run",
              color: "#112233",
              kind: "build",
              frequency: "daily",
              frequencyValue: 1,
              startDate: "2026-01-01",
              createdAt: "2026-01-01T00:00:00.000Z",
              updatedAt: "2026-01-01T00:00:00.000Z",
            },
          ],
          logs: [
            {
              id: 2,
              clientId: "l-2",
              habitId: 1,
              logDate: "2026-01-02",
              createdAt: "2026-01-01T00:00:00.000Z",
              updatedAt: "2026-01-01T00:00:00.000Z",
            },
          ],
          nextId: 3,
        })
      );
      let blob: Blob | undefined;
      URL.createObjectURL = vi.fn((value: Blob | MediaSource) => {
        blob = value as Blob;
        return "blob:backup";
      });
      URL.revokeObjectURL = vi.fn();
      let downloadName = "";
      vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
        this: HTMLAnchorElement
      ) {
        downloadName = this.download;
      });
      renderWithProviders(<DataSettings />, GUEST);

      fireEvent.click(screen.getByRole("button", { name: "Export" }));

      expect(
        await screen.findByText(/Backup saved as focus-habit-\d{4}-\d{2}-\d{2}\.json/)
      ).toBeInTheDocument();
      expect(downloadName).toMatch(/^focus-habit-\d{4}-\d{2}-\d{2}\.json$/);
      const file = JSON.parse(await readBlob(blob!)) as Record<string, unknown>;
      expect(file).toMatchObject({ app: "focus-habit", version: 1, categories: [] });
      expect(file.habits).toEqual([expect.objectContaining({ clientId: "h-1", name: "Run" })]);
      expect(file.logs).toEqual([{ id: 2, clientId: "l-2", habitId: 1, logDate: "2026-01-02" }]);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:backup");
    });

    it("exports the signed-in data from the API", async () => {
      const api = createMockApi({
        categories: [{ id: 5, name: "Mind", color: "#9b59b6" }],
        habits: [{ id: 1, name: "Read", color: "#112233", categoryId: 5 }],
        logs: [{ id: 2, habitId: 1, logDate: "2026-01-02" }],
      });
      let blob: Blob | undefined;
      URL.createObjectURL = vi.fn((value: Blob | MediaSource) => {
        blob = value as Blob;
        return "blob:backup";
      });
      URL.revokeObjectURL = vi.fn();
      vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
      renderWithProviders(<DataSettings />, { apiManager: api.apiManager });

      fireEvent.click(screen.getByRole("button", { name: "Export" }));

      await screen.findByText(/Backup saved as/);
      const file = JSON.parse(await readBlob(blob!)) as {
        habits: unknown[];
        logs: unknown[];
        categories: unknown[];
      };
      expect([file.habits.length, file.logs.length, file.categories.length]).toEqual([1, 1, 1]);
    });
  });

  describe("import (guest)", () => {
    it("asks first, then merges the file into the browser data", async () => {
      renderWithProviders(<DataSettings />, GUEST);

      pickFile(backupFile());

      const dialog = await screen.findByRole("dialog");
      expect(within(dialog).getByText("Habits: 1")).toBeInTheDocument();
      expect(within(dialog).getByText("Check-ins: 1")).toBeInTheDocument();
      expect(within(dialog).getByText("Categories: 1")).toBeInTheDocument();
      expect(guestData()).toBeNull();

      fireEvent.click(within(dialog).getByRole("button", { name: "Import" }));

      expect(
        await screen.findByText(/Import complete: 1 habits, 1 check-ins, 1 categories/)
      ).toBeInTheDocument();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      const data = guestData();
      expect(data?.habits).toEqual([expect.objectContaining({ name: "Read", categoryId: 1 })]);
      expect(data?.categories).toEqual([expect.objectContaining({ name: "Mind" })]);
      expect(data?.logs).toHaveLength(1);
    });

    it("writes nothing when the user cancels", async () => {
      renderWithProviders(<DataSettings />, GUEST);

      pickFile(backupFile());
      fireEvent.click(
        within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" })
      );

      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      expect(guestData()).toBeNull();
    });

    it("shows an error for a file that is not JSON", async () => {
      renderWithProviders(<DataSettings />, GUEST);

      pickFile("not json");

      expect(await screen.findByRole("alert")).toHaveTextContent("This file is not valid JSON.");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("refuses another app, another version and a broken shape without writing", async () => {
      renderWithProviders(<DataSettings />, GUEST);

      pickFile(backupFile({ app: "notes" }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "This is not a Focus Habit backup."
      );

      pickFile(backupFile({ version: 9 }));
      await waitFor(() =>
        expect(screen.getByRole("alert")).toHaveTextContent("Unsupported backup version: 9.")
      );

      pickFile(
        backupFile({ logs: [{ id: 2, clientId: "l", habitId: 77, logDate: "2026-01-02" }] })
      );
      await waitFor(() =>
        expect(screen.getByRole("alert")).toHaveTextContent(/damaged or incomplete.*habitId/)
      );

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(guestData()).toBeNull();
    });
  });

  describe("import (signed in)", () => {
    it("says what the import is doing while it runs", async () => {
      const api = createMockApi();
      const server = api.fetchFn.getMockImplementation()!;
      let release = () => {};
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      api.fetchFn.mockImplementation(async (input, init) => {
        if (init?.method === "POST" && String(input).endsWith("/logs/batch")) await gate;
        return server(input, init);
      });
      renderWithProviders(<DataSettings />, { apiManager: api.apiManager });

      pickFile(backupFile());
      const dialog = await screen.findByRole("dialog");
      fireEvent.click(within(dialog).getByRole("button", { name: "Import" }));

      expect(await within(dialog).findByText("Merging 1 check-in...")).toBeInTheDocument();
      release();
      await screen.findByText(/Import complete/);
    });

    it("updates known habits by clientId and creates the rest through the batch endpoints", async () => {
      const api = createMockApi({
        habits: [{ id: 1, clientId: "h-1", name: "Old name", color: "#000000" }],
        logs: [{ id: 3, habitId: 1, logDate: "2026-01-02" }],
      });
      renderWithProviders(<DataSettings />, { apiManager: api.apiManager });

      pickFile(backupFile());
      fireEvent.click(
        within(await screen.findByRole("dialog")).getByRole("button", { name: "Import" })
      );

      await screen.findByText(/Import complete/);
      const live = api.state.habits.filter((habit) => habit.deletedAt === undefined);
      expect(live).toHaveLength(1);
      expect(live[0]).toMatchObject({ id: 1, name: "Read" });
      expect(api.state.categories).toEqual([expect.objectContaining({ name: "Mind" })]);
      expect(live[0].categoryId).toBe(api.state.categories[0].id);
      // The day was already marked: no second log
      expect(api.state.logs).toHaveLength(1);
    });

    it("creates new habits and logs, restores deleted ones, and is safe to repeat", async () => {
      const api = createMockApi({
        habits: [
          {
            id: 1,
            clientId: "h-1",
            name: "Gone",
            color: "#000000",
            deletedAt: "2026-01-05T00:00:00Z",
          },
        ],
      });
      renderWithProviders(<DataSettings />, { apiManager: api.apiManager });

      for (let run = 0; run < 2; run++) {
        pickFile(backupFile());
        fireEvent.click(
          within(await screen.findByRole("dialog")).getByRole("button", { name: "Import" })
        );
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      }

      expect(api.state.habits).toHaveLength(1);
      expect(api.state.habits[0]).toMatchObject({ name: "Read", deletedAt: undefined });
      expect(api.state.logs.filter((log) => log.deletedAt === undefined)).toHaveLength(1);
      expect(api.state.categories).toHaveLength(1);
    });

    it("tells the user when the server refuses", async () => {
      const api = createMockApi();
      renderWithProviders(<DataSettings />, { apiManager: api.apiManager });
      pickFile(
        backupFile({
          categories: [
            { id: 5, clientId: "c-5", name: "Mind", color: "#9b59b6", prefabKey: "x".repeat(41) },
          ],
        })
      );

      expect(await screen.findByRole("alert")).toHaveTextContent("damaged or incomplete");
      expect(api.requests.filter((r) => r.method !== "GET")).toHaveLength(0);
    });
  });
});
