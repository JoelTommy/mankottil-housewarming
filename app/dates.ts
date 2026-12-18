import { event } from "./config";

// Formatted once on the server so the client HTML matches and hydration is clean.
function fmt(locale: string, opts: Intl.DateTimeFormatOptions, fallback: string) {
  try {
    return new Intl.DateTimeFormat(locale, { timeZone: "Asia/Kolkata", ...opts }).format(
      new Date(event.date),
    );
  } catch {
    return fallback;
  }
}

export const dateStrings = {
  weekdayEn: fmt("en-IN", { weekday: "long" }, "Saturday"),
  weekdayMl: fmt("ml-IN", { weekday: "short" }, "ശനി"),
  dayEn: fmt("en-IN", { day: "numeric" }, "26"),
  dayMl: fmt("ml-IN", { day: "numeric" }, "26"),
  monthYearEn: fmt("en-IN", { month: "long", year: "numeric" }, "December 2026"),
  monthMl: fmt("ml-IN", { month: "long" }, "ഡിസംബർ"),
  timeEn: event.timeLabelEn,
  timeMl: event.timeLabelMl,
};

export type DateStrings = typeof dateStrings;
