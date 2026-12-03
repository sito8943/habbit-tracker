import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";
import { createMockApi } from "./test/mockApi";
import { renderWithProviders } from "./test/renderWithProviders";
import { formatDate, today } from "./features/habits/utils/habits";

describe("App integration", () => {
  it("supports the core flow across Home and Calendar views", async () => {
    const now = new Date();
    const initialDate = today();
    const expectedCalendarSelection = formatDate(new Date(now.getFullYear(), now.getMonth(), 5));
    const { apiManager } = createMockApi();

    renderWithProviders(<App />, { apiManager });

    expect(await screen.findByRole("heading", { level: 2 }, { timeout: 10_000 })).toHaveTextContent(
      `${initialDate} — 0/0 done`
    );

    fireEvent.change(screen.getByPlaceholderText("New habit..."), {
      target: { value: "Meditate" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
        `${initialDate} — 0/1 done`
      )
    );
    await waitFor(() => expect(screen.getByText("Meditate")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("checkbox", { name: "Meditate" }));
    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
        `${initialDate} — 1/1 done`
      )
    );

    fireEvent.click(screen.getByRole("link", { name: "Calendar" }));
    expect(
      await screen.findByRole("heading", { level: 3, name: /\d{4}/ }, { timeout: 10_000 })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "5" }));

    expect(await screen.findByRole("heading", { level: 2 }, { timeout: 10_000 })).toHaveTextContent(
      `${expectedCalendarSelection} — 0/1 done`
    );
  }, 15_000);
});
