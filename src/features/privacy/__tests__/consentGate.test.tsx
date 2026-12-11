import { act, fireEvent, render, screen } from "@testing-library/react";
import { useTrack } from "@sito/feature-usage/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ConsentProvider,
  DataChoices,
  FeatureUsageProvider,
  PrivacySettings,
} from "@/features/privacy";
import { CONSENT_STORAGE_KEY } from "@/features/privacy/constants";
import { readStoredConsent } from "@/features/privacy/utils";
import type { FocusHabitFeature } from "@/shared/lib/featureUsage";

vi.mock("@/config/env", () => ({
  env: { usageUrl: "https://usage.test", usageKey: "public-key" },
}));

const requests: string[] = [];
const sentBodies = () => requests.filter((body) => body.includes('"events"'));

const TrackButton = () => {
  const track = useTrack<FocusHabitFeature>();
  return <button onClick={() => track("habit.create")}>do it</button>;
};

const renderApp = () =>
  render(
    <ConsentProvider>
      <FeatureUsageProvider>
        <TrackButton />
        <DataChoices />
        <PrivacySettings />
      </FeatureUsageProvider>
    </ConsentProvider>
  );

/** The tracker sends on pagehide (jsdom has no sendBeacon: it falls back to fetch) */
const flush = async () => {
  await act(async () => {
    window.dispatchEvent(new Event("pagehide"));
    await Promise.resolve();
  });
};

describe("consent gate", () => {
  beforeEach(() => {
    requests.length = 0;
    localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: string, init?: { body?: string }) => {
        requests.push(init?.body ?? "");
        return Promise.resolve(new Response("{}", { status: 200 }));
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("asks first, with accept and decline of equal weight, and sends nothing meanwhile", async () => {
    renderApp();
    const accept = screen.getByRole("button", { name: "Allow" });
    const decline = screen.getByRole("button", { name: "Don't allow" });
    expect(accept.className).toBe(decline.className);

    fireEvent.click(screen.getByRole("button", { name: "do it" }));
    await flush();

    expect(requests).toEqual([]);
    expect(readStoredConsent(CONSENT_STORAGE_KEY)).toBeNull();
  });

  it("sends the action after accepting, and the notice goes away", async () => {
    renderApp();
    fireEvent.click(screen.getAllByRole("button", { name: "Allow" })[0]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(readStoredConsent(CONSENT_STORAGE_KEY)?.analytics).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "do it" }));
    await flush();

    const [body] = sentBodies();
    expect(body).toContain('"feature":"habit.create"');
    expect(body).toContain('"app":"focus-habit"');
  });

  it("sends nothing after declining", async () => {
    renderApp();
    fireEvent.click(screen.getAllByRole("button", { name: "Don't allow" })[0]);
    expect(readStoredConsent(CONSENT_STORAGE_KEY)?.analytics).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "do it" }));
    await flush();

    expect(requests).toEqual([]);
  });

  it("stops and forgets pending events when revoked in Settings", async () => {
    localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({ analytics: true, version: 1, decidedAt: new Date().toISOString() })
    );
    renderApp();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "do it" }));
    fireEvent.click(settingsChoice("Don't allow"));
    expect(readStoredConsent(CONSENT_STORAGE_KEY)?.analytics).toBe(false);
    requests.length = 0;

    fireEvent.click(screen.getByRole("button", { name: "do it" }));
    await flush();

    expect(sentBodies()).toEqual([]);
  });
});

/** The Settings choice is a radio; the notice (if open) has plain buttons */
function settingsChoice(name: string): HTMLElement {
  return screen.getByRole("radio", { name });
}
