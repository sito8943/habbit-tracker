import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";
import { createMockApi } from "./test/mockApi";
import { renderWithProviders } from "./test/renderWithProviders";
import { formatDate, parseDate } from "./features/habits/utils/habits";

const longDate = (day: string) =>
  parseDate(day).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

describe("App integration", () => {
  it("supports the core flow across Home and Calendar views", async () => {
    const now = new Date();
    const expectedCalendarSelection = formatDate(new Date(now.getFullYear(), now.getMonth(), 5));
    const { apiManager } = createMockApi();

    renderWithProviders(<App />, { apiManager });

    expect(await screen.findByText("No habits yet.", {}, { timeout: 10_000 })).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("New habit..."), {
      target: { value: "Meditate" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(await screen.findByText("0/1 done", {}, { timeout: 10_000 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "Mark Meditate as done" }));
    expect(await screen.findByText("1/1 done", {}, { timeout: 10_000 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: "Calendar" }));
    expect(
      await screen.findByRole("heading", { level: 3, name: /\d{4}/ }, { timeout: 10_000 })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "5" }));

    expect(
      await screen.findByText(longDate(expectedCalendarSelection), {}, { timeout: 10_000 })
    ).toBeInTheDocument();
    expect(screen.getByText("0/1 done")).toBeInTheDocument();
  }, 15_000);
});
