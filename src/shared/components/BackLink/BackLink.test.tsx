import { fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { BackLink } from "./BackLink";

const renderAt = (initialEntries: string[], fallback?: string) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={<p>today page</p>} />
        <Route
          path="/settings"
          element={
            <>
              <BackLink fallback={fallback} />
              <p>settings page</p>
            </>
          }
        />
        <Route path="/auth" element={<p>sign in page</p>} />
        <Route path="/from" element={<Link to="/settings">open settings</Link>} />
      </Routes>
    </MemoryRouter>
  );

describe("BackLink", () => {
  it("returns to the page it came from", () => {
    renderAt(["/from"]);
    fireEvent.click(screen.getByRole("link", { name: "open settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByRole("link", { name: "open settings" })).toBeInTheDocument();
  });

  it("falls back to Today when the page was opened directly", () => {
    renderAt(["/settings"]);

    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByText("today page")).toBeInTheDocument();
  });

  it("falls back to the given route when the page was opened directly", () => {
    renderAt(["/settings"], "/auth");

    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByText("sign in page")).toBeInTheDocument();
  });
});
