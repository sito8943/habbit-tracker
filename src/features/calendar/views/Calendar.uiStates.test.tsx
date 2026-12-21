import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import Calendar from "./Calendar";
import { holdGets } from "@/test/holdGets";
import { createMockApi } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";

const HABIT = { id: 1, name: "Read", color: "#3498db" };

const renderCalendar = () => {
  const api = createMockApi({ habits: [HABIT] });
  const gate = holdGets(api, "habits");
  renderWithProviders(
    <MemoryRouter>
      <Calendar />
    </MemoryRouter>,
    { apiManager: api.apiManager }
  );
  return gate;
};

describe("Calendar loading and error states", () => {
  it("keeps the month and shows a skeleton, not a 0/0 day, while the habits load", async () => {
    const gate = renderCalendar();

    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Loading the day").closest("[role=status]")).toBeInTheDocument();
    expect(screen.queryByText("No habits on this day")).not.toBeInTheDocument();
    expect(screen.queryByText("0/0")).not.toBeInTheDocument();

    gate.release();
    expect(
      await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 })
    ).toBeInTheDocument();
    expect(screen.queryByText("Loading the day")).not.toBeInTheDocument();
  });

  it("shows the failure with Retry and the request id, never an empty day", async () => {
    const gate = renderCalendar();

    gate.fail("req-cal-1");
    expect(await screen.findByText("Couldn’t load your habits.")).toBeInTheDocument();
    expect(screen.getByText(/Error ID/)).toHaveTextContent("req-cal-1");
    // The failure is told once: no second notice under the box
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.queryByText("No habits on this day")).not.toBeInTheDocument();
    expect(screen.queryByText("0/0")).not.toBeInTheDocument();

    gate.stop();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(
      await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 })
    ).toBeInTheDocument();
  });
});
