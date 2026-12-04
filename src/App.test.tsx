import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";
import { createMockApi } from "./test/mockApi";
import { renderWithProviders } from "./test/renderWithProviders";
import { parseDate, today } from "./features/habits/utils/habits";

const longDate = (day: string) =>
  parseDate(day).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

describe("App integration", () => {
  it("supports the core flow across Home and Calendar views", async () => {
    const { apiManager } = createMockApi();

    renderWithProviders(<App />, { apiManager });

    expect(await screen.findByText("No habits yet.", {}, { timeout: 10_000 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "New habit" }));
    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Meditate" } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    expect(await screen.findByText("0/1 done", {}, { timeout: 10_000 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "Mark Meditate as done" }));
    expect(await screen.findByText("1/1 done", {}, { timeout: 10_000 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: "Calendar" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: /\d{4}/ }, { timeout: 10_000 })
    ).toBeInTheDocument();

    // Today is selected in the grid and already counts the habit logged on Today
    const todayCell = screen.getByRole("button", {
      name: new RegExp(`${longDate(today())}, 1 of 1 done`),
    });
    expect(todayCell).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("checkbox", { name: "Mark Meditate as done" })).toHaveAttribute(
      "aria-checked",
      "true"
    );

    fireEvent.click(screen.getByRole("link", { name: "Today" }));
    expect(await screen.findByText("1/1 done", {}, { timeout: 10_000 })).toBeInTheDocument();
  }, 15_000);
});
