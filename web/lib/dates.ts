/**
 * Dates and times, spelled by the site rather than by `Intl`.
 *
 * Every date on the site used to be a `toLocaleDateString("en-GB", …)` or an
 * `Intl.DateTimeFormat("en-GB", …).format()`. The *words* those return come
 * from each engine's copy of the CLDR locale data, and the copies disagree:
 * Node on the server writes `Sun 29 Nov 16:00` and `4–6 Sept`, Safari writes
 * `Sun 29 Nov at 16:00` and `4–6 Sep`. A component that renders on the server
 * and hydrates in the browser then hydrates different text — React #418 on
 * `/game` and `/f1`, in production, for every Safari reader.
 *
 * So `Intl` is asked only for **numbers** (year, month, day, hour, minute in a
 * zone — digits are the same everywhere), and the words are ours: a fixed
 * table of month and weekday names, and one way of joining them. The output
 * is identical on any engine, so a string can be rendered on either side.
 *
 * Use these, not `toLocale*String`, for anything a client component prints.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export type DateParts = {
  year: number;
  /** 1–12 */
  month: number;
  day: number;
  hour: number;
  minute: number;
  /** 0 = Sunday */
  weekday: number;
};

/**
 * The calendar fields of an instant in a zone — `undefined` is the runtime's
 * own (the reader's, in a browser; UTC on the server).
 */
export function dateParts(iso: string | Date, timeZone?: string): DateParts {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    // h23, not `hour12: false`: some engines print midnight as "24" with the
    // latter.
    hourCycle: "h23",
  }).formatToParts(typeof iso === "string" ? new Date(iso) : iso);
  const n = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const year = n("year");
  const month = n("month");
  const day = n("day");
  return {
    year,
    month,
    day,
    hour: n("hour") % 24,
    minute: n("minute"),
    // The weekday of a calendar date does not depend on any zone.
    weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "16:00" */
export const fmtTime = (p: DateParts) => `${pad(p.hour)}:${pad(p.minute)}`;
/** "29 Nov" */
export const fmtDayMonth = (p: DateParts) => `${p.day} ${MONTHS[p.month - 1]}`;
/** "Sun 29 Nov" */
export const fmtDay = (p: DateParts) => `${WEEKDAYS[p.weekday]} ${fmtDayMonth(p)}`;
/** "Sun 29 Nov at 16:00" */
export const fmtDayTime = (p: DateParts) => `${fmtDay(p)} at ${fmtTime(p)}`;
/** "14 Mar 2026" */
export const fmtDate = (p: DateParts) => `${fmtDayMonth(p)} ${p.year}`;
/** "29 November" */
export const fmtDayMonthLong = (p: DateParts) => `${p.day} ${MONTHS_LONG[p.month - 1]}`;
/** "March 2026" */
export const fmtMonthYear = (p: DateParts) => `${MONTHS_LONG[p.month - 1]} ${p.year}`;
/** The short month name on its own — "Sep", never "Sept". */
export const monthShort = (p: DateParts) => MONTHS[p.month - 1];
