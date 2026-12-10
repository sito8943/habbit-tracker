import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WEEK_START_STORAGE_KEY } from "@/features/settings/providers/WeekStart/constants";
import { renderWithProviders } from "@/test/renderWithProviders";
import MonthGrid from "./MonthGrid";

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const renderDecember = (weekStart?: string) => {
  if (weekStart) localStorage.setItem(WEEK_START_STORAGE_KEY, JSON.stringify(weekStart));
  // 1 Dec 2026 is a Tuesday
  return renderWithProviders(<MonthGrid year={2026} month={11} />);
};

const headerNames = () =>
  WEEKDAY_NAMES.map((name) => ({ name, node: screen.getByText(name) }))
    .sort((a, b) =>
      a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    )
    .map(({ name }) => name);

describe("MonthGrid week start", () => {
  afterEach(() => localStorage.clear());

  it("starts on Sunday by default, with two blanks before Tuesday", () => {
    const { container } = renderDecember();

    expect(headerNames()).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
    expect(container.querySelectorAll(".month-grid__days > span[aria-hidden]")).toHaveLength(9);
  });

  it("starts on Monday with one blank before Tuesday", () => {
    const { container } = renderDecember("monday");

    expect(headerNames()).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    expect(container.querySelectorAll(".month-grid__days > span[aria-hidden]")).toHaveLength(8);
  });
});
