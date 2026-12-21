import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HabitView } from "@/features/habits/hooks";
import { HabitListSkeleton } from ".";

describe("HabitListSkeleton", () => {
  it("shapes the grid view like the cards, with one status for screen readers", () => {
    render(<HabitListSkeleton view={HabitView.Grid} label="Loading habits" />);

    expect(screen.getByText("Loading habits").closest("[role=status]")).toBeInTheDocument();
    expect(document.querySelectorAll(".habit-list-skeleton__card")).toHaveLength(6);
    expect(document.querySelector(".habit-list-skeleton__grid")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
  });

  it("keeps rows for the list view", () => {
    render(<HabitListSkeleton view={HabitView.List} label="Loading habits" />);

    expect(screen.getByText("Loading habits").closest("[role=status]")).toBeInTheDocument();
    expect(document.querySelector(".habit-list-skeleton__card")).toBeNull();
    expect(document.querySelectorAll(".sito-ui-skeleton__item")).toHaveLength(4);
  });
});
