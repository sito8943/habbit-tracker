import { render, screen } from "@testing-library/react";
import Notice from "./Notice";

describe("Notice", () => {
  it("renders status by default", () => {
    render(<Notice>All good</Notice>);

    expect(screen.getByRole("status")).toHaveTextContent("All good");
  });

  it("has no glyph for the neutral tone", () => {
    render(<Notice>Plain</Notice>);

    expect(screen.getByRole("status").querySelector(".notice__icon")).toBeNull();
  });

  it("supports alert role and tone classes", () => {
    render(
      <Notice role="alert" tone="error">
        Something went wrong
      </Notice>
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong");
    expect(alert).toHaveClass("notice--error");
    // Not colour only: the tone has a glyph
    expect(alert.querySelector(".notice__icon")).not.toBeNull();
  });
});
