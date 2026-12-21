import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import Categories from "./Categories";
import { holdGets } from "@/test/holdGets";
import { createMockApi } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";

const renderCategories = () => {
  const api = createMockApi({
    categories: [{ id: 1, name: "Health", color: "#2ecc71", icon: "heart-pulse" }],
  });
  const gate = holdGets(api, "categories");
  renderWithProviders(
    <MemoryRouter>
      <Categories />
    </MemoryRouter>,
    { apiManager: api.apiManager }
  );
  return gate;
};

describe("Categories loading and error states", () => {
  it("keeps the title and shows a skeleton, not the empty state, while loading", async () => {
    const gate = renderCategories();

    expect(screen.getByRole("heading", { level: 1, name: "Categories" })).toBeInTheDocument();
    expect(screen.getByText("Loading categories").closest("[role=status]")).toBeInTheDocument();
    expect(screen.queryByText(/No categories yet/)).not.toBeInTheDocument();

    gate.release();
    expect(await screen.findByText("Health", {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(screen.queryByText("Loading categories")).not.toBeInTheDocument();
  });

  it("shows the failure with Retry and the request id, never the empty state or suggestions", async () => {
    const gate = renderCategories();

    gate.fail("req-cat-1");
    expect(await screen.findByText("Couldn’t load your categories.")).toBeInTheDocument();
    expect(screen.getByText(/Error ID/)).toHaveTextContent("req-cat-1");
    expect(screen.queryByText(/No categories yet/)).not.toBeInTheDocument();
    expect(screen.queryByText("Suggestions")).not.toBeInTheDocument();

    gate.stop();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Health", {}, { timeout: 10_000 })).toBeInTheDocument();
  });

  it("shows no count while the habits are unknown, and 'No habits' once they load empty", async () => {
    const api = createMockApi({
      categories: [{ id: 1, name: "Health", color: "#2ecc71", icon: "heart-pulse" }],
    });
    const gate = holdGets(api, "habits");
    renderWithProviders(
      <MemoryRouter>
        <Categories />
      </MemoryRouter>,
      { apiManager: api.apiManager }
    );

    expect(await screen.findByText("Health", {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(screen.queryByText("No habits")).not.toBeInTheDocument();
    expect(screen.queryByText(/\d+ habits?$/)).not.toBeInTheDocument();

    gate.release();
    expect(await screen.findByText("No habits", {}, { timeout: 10_000 })).toBeInTheDocument();
  });
});
