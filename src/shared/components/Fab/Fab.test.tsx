import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Fab } from "./Fab";

describe("Fab", () => {
  it("is a button named by its label and calls onClick", () => {
    const onClick = vi.fn();
    render(<Fab label="New thing" onClick={onClick} />);

    fireEvent.click(screen.getByRole("button", { name: "New thing" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows the label text and an icon, plus by default", () => {
    const { container, rerender } = render(<Fab label="New thing" onClick={vi.fn()} />);
    expect(screen.getByText("New thing")).toBeInTheDocument();
    expect(container.querySelector("svg.fa-plus")).not.toBeNull();

    rerender(<Fab label="New thing" icon={faTrash} onClick={vi.fn()} />);
    expect(container.querySelector("svg.fa-trash")).not.toBeNull();
  });
});
