import { render, screen } from "@testing-library/react";
import SplashScreen from "./SplashScreen";

describe("SplashScreen", () => {
  it("shows the logo and announces loading", () => {
    render(<SplashScreen />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading Focus Habit");
    expect(screen.getByText("Focus Habit")).toBeInTheDocument();
  });
});
