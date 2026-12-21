import { afterEach, beforeEach } from "vitest";
import { cleanup, configure } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import i18n from "@/i18n";

// findBy*/waitFor default to 1 s, too short when the full suite loads every core
configure({ asyncUtilTimeout: 5_000 });

// Specs assert the English copy whatever the machine language is
beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

// jsdom has no ResizeObserver (useFluidHover watches the sidebar with one)
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
