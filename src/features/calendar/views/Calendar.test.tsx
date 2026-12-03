import { fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import Home from "../../habits/views/Home";
import Calendar from "./Calendar";
import { createMockApi } from "../../../test/mockApi";
import { formatDate, parseDate } from "../../habits/utils/habits";
import { renderWithProviders } from "../../../test/renderWithProviders";

describe("Calendar view", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders without crashing", async () => {
    const { apiManager } = createMockApi();

    renderWithProviders(
      <MemoryRouter initialEntries={["/calendar"]}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calendar" element={<Calendar />} />
        </Routes>
      </MemoryRouter>,
      { apiManager }
    );

    await waitFor(() => expect(screen.getByRole("heading", { level: 3 })).toBeInTheDocument());
    expect(screen.getByText("Su")).toBeInTheDocument();
  });

  it("selects a date and navigates back to home", async () => {
    const now = new Date();
    const expectedDate = formatDate(new Date(now.getFullYear(), now.getMonth(), 5));

    const { apiManager } = createMockApi({
      habits: [{ id: 1, name: "Read", color: "#3498db" }],
    });

    renderWithProviders(
      <MemoryRouter initialEntries={["/calendar"]}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calendar" element={<Calendar />} />
        </Routes>
      </MemoryRouter>,
      { apiManager }
    );

    fireEvent.click(screen.getByRole("button", { name: "5" }));

    const dateLabel = parseDate(expectedDate).toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    expect(await screen.findByText(dateLabel, {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(await screen.findByText("0/1 done", {}, { timeout: 10_000 })).toBeInTheDocument();
  });
});
