import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UpdateDialog } from "./UpdateDialog";

const sw = vi.hoisted(() => ({
  needRefresh: false,
  setNeedRefresh: vi.fn(),
  updateServiceWorker: vi.fn(async () => {}),
}));

vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({
    needRefresh: [sw.needRefresh, sw.setNeedRefresh],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: sw.updateServiceWorker,
  }),
}));

const setControlled = (controlled: boolean) => {
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { controller: controlled ? {} : null },
  });
};

describe("UpdateDialog", () => {
  beforeEach(() => {
    sw.needRefresh = true;
    sw.setNeedRefresh.mockClear();
    sw.updateServiceWorker.mockClear();
    setControlled(true);
  });

  it("is hidden when there is no update", () => {
    sw.needRefresh = false;
    render(<UpdateDialog />);
    expect(screen.queryByText("New version available")).not.toBeInTheDocument();
  });

  it("asks to update when a new worker waits and the page is controlled", () => {
    render(<UpdateDialog />);
    expect(screen.getByText("New version available")).toBeInTheDocument();
  });

  it("reloads through the service worker on Update", () => {
    render(<UpdateDialog />);
    fireEvent.click(screen.getByRole("button", { name: "Update" }));
    expect(sw.updateServiceWorker).toHaveBeenCalledWith(true);
  });

  it("hides the dialog on Later", () => {
    render(<UpdateDialog />);
    fireEvent.click(screen.getByRole("button", { name: "Later" }));
    expect(sw.setNeedRefresh).toHaveBeenCalledWith(false);
  });

  it("updates silently when the page is not controlled", () => {
    setControlled(false);
    render(<UpdateDialog />);
    expect(screen.queryByText("New version available")).not.toBeInTheDocument();
    expect(sw.setNeedRefresh).toHaveBeenCalledWith(false);
    expect(sw.updateServiceWorker).toHaveBeenCalledWith();
  });
});
