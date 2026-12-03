import { describe, expect, it } from "vitest";
import { getFrequencyLabel, getWeekdaysFromMask } from "./frequency";

describe("frequency utils", () => {
  it("reads the weekday bitmask with Monday as bit 0", () => {
    expect(getWeekdaysFromMask(0b0010101)).toEqual(["Mon", "Wed", "Fri"]);
  });

  it("describes each frequency", () => {
    expect(getFrequencyLabel({ frequency: "daily", frequencyValue: 0 })).toBe("Every day");
    expect(getFrequencyLabel({ frequency: "weekdays", frequencyValue: 0b0010101 })).toBe(
      "Mon, Wed, Fri"
    );
    expect(getFrequencyLabel({ frequency: "weekdays", frequencyValue: 0b1111111 })).toBe(
      "Every day"
    );
    expect(getFrequencyLabel({ frequency: "interval", frequencyValue: 3 })).toBe("Every 3 days");
    expect(getFrequencyLabel({ frequency: "week", frequencyValue: 3 })).toBe("3 times a week");
    expect(getFrequencyLabel({ frequency: "month", frequencyValue: 1 })).toBe("Once a month");
  });
});
