import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import type { ReactElement } from "react";
import View from "./View";
import { createMockApi } from "@/test/mockApi";
import { AppProviders } from "@/shared/providers";

const renderView = (indexElement: ReactElement = <p data-testid="outlet-content">outlet</p>) =>
  render(
    <AppProviders apiManager={createMockApi().apiManager}>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<View />}>
            <Route index element={indexElement} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AppProviders>
  );

describe("View layout", () => {
  it("renders the sidebar and the main region", () => {
    renderView();

    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Today" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Calendar" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("renders nested route content", () => {
    renderView(<p data-testid="custom-outlet">custom-outlet</p>);

    expect(screen.getByTestId("custom-outlet")).toBeInTheDocument();
  });

  it("opens the drawer from the top bar and closes it", () => {
    renderView();

    const menu = screen.getByRole("button", { name: "Open menu" });
    expect(menu).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(menu).toHaveAttribute("aria-expanded", "false");
  });
});
