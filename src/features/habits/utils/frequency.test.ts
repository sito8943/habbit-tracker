import { describe, expect, it } from "vitest";
import i18n from "../../../i18n";
import {
  countWeekdays,
  decodeWeekdaysMin,
  encodeWeekdaysMin,
  getFrequencyLabel,
  getWeekdaysFromMask,
} from "./frequency";

const t = i18n.getFixedT("en", "habits");
const tEs = i18n.getFixedT("es", "habits");

describe("frequency utils", () => {
  it("reads the weekday bitmask with Monday as bit 0", () => {
    expect(getWeekdaysFromMask(0b0010101, t)).toEqual(["Mon", "Wed", "Fri"]);
  });

  it("describes each frequency", () => {
    expect(getFrequencyLabel({ frequency: "daily", frequencyValue: 0 }, t)).toBe("Every day");
    expect(getFrequencyLabel({ frequency: "weekdays", frequencyValue: 0b0010101 }, t)).toBe(
      "Mon, Wed, Fri"
    );
    expect(getFrequencyLabel({ frequency: "weekdays", frequencyValue: 0b1111111 }, t)).toBe(
      "Every day"
    );
    expect(getFrequencyLabel({ frequency: "interval", frequencyValue: 3 }, t)).toBe("Every 3 days");
    expect(getFrequencyLabel({ frequency: "week", frequencyValue: 3 }, t)).toBe("3 times a week");
    expect(getFrequencyLabel({ frequency: "month", frequencyValue: 1 }, t)).toBe("Once a month");
  });

  it("describes weekdays_min", () => {
    expect(getFrequencyLabel({ frequency: "weekdays_min", frequencyValue: 21 + 2 * 128 }, t)).toBe(
      "At least 2 a week on Mon, Wed, Fri"
    );
  });

  it("speaks Spanish with plurals", () => {
    expect(getFrequencyLabel({ frequency: "week", frequencyValue: 1 }, tEs)).toBe(
      "Una vez por semana"
    );
    expect(getFrequencyLabel({ frequency: "week", frequencyValue: 3 }, tEs)).toBe(
      "3 veces por semana"
    );
    expect(getFrequencyLabel({ frequency: "weekdays", frequencyValue: 0b0010101 }, tEs)).toBe(
      "Lun, Mié, Vie"
    );
  });

  it("pluralises the streak label in both languages", () => {
    expect(t("streak", { count: 1 })).toBe("1-day streak");
    expect(t("streak", { count: 5 })).toBe("5-day streak");
    expect(tEs("streak", { count: 1 })).toBe("Racha de 1 día");
    expect(tEs("streak", { count: 5 })).toBe("Racha de 5 días");
  });

  it("formats a date in the active language", () => {
    const format: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };
    const date = new Date(2026, 11, 3, 12);
    expect(date.toLocaleDateString("en", format)).toBe("Thursday, December 3");
    expect(date.toLocaleDateString("es", format)).toBe("jueves, 3 de diciembre");
  });
});

describe("weekdays_min encoding", () => {
  it("packs the weekday mask and the times as mask + times x 128", () => {
    expect(encodeWeekdaysMin(0b0010101, 2)).toBe(21 + 256);
    expect(decodeWeekdaysMin(21 + 256)).toEqual({ mask: 0b0010101, times: 2 });
  });

  it("round-trips every mask and times", () => {
    for (let mask = 1; mask < 128; mask += 7) {
      for (let times = 1; times <= 7; times++) {
        expect(decodeWeekdaysMin(encodeWeekdaysMin(mask, times))).toEqual({ mask, times });
      }
    }
  });

  it("counts the days in a mask", () => {
    expect(countWeekdays(0b0010101)).toBe(3);
    expect(countWeekdays(0b1111111)).toBe(7);
  });
});
