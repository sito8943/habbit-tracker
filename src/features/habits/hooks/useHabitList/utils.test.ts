import { describe, expect, it } from "vitest";
import i18n from "../../../../i18n";
import { getStreakLabel } from "./utils";

const t = i18n.getFixedT("en", "habits");
const tEs = i18n.getFixedT("es", "habits");

describe("getStreakLabel", () => {
  it("names what the streak counts", () => {
    expect(getStreakLabel(3, "days", t)).toBe("3-day streak");
    expect(getStreakLabel(3, "weeks", t)).toBe("3-week streak");
    expect(getStreakLabel(5, "times", t)).toBe("5-time streak");
    expect(getStreakLabel(4, "months", t)).toBe("4-month streak");
    expect(getStreakLabel(1, "weeks", tEs)).toBe("Racha de 1 semana");
    expect(getStreakLabel(2, "months", tEs)).toBe("Racha de 2 meses");
  });

  it("says there is no streak at 0", () => {
    expect(getStreakLabel(0, "weeks", t)).toBe("No streak yet");
  });
});
