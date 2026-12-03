// Every format is in UTC, with short weekdays and months
const options = { timeZone: "UTC" } as const;
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  ...options,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  ...options,
  day: "numeric",
  month: "short",
  year: "numeric",
});
const shortDateFormat = new Intl.DateTimeFormat("en-GB", {
  ...options,
  day: "numeric",
  month: "short",
});

// "Sun 24 May 2026" (en-GB puts a comma after the weekday)
export function formatDay(date: string | Date): string {
  return dayFormat.format(new Date(date)).replace(",", "");
}

// "16 Aug 2025"
export function formatDate(date: string | Date): string {
  return dateFormat.format(new Date(date));
}

// "4 Oct"
export function formatShortDate(date: string | Date): string {
  return shortDateFormat.format(new Date(date));
}

// "22–24 May 2026", or "30 Aug – 1 Sept 2025" across two months
export function formatDateRange(
  from: string | Date,
  to: string | Date,
): string {
  return dateFormat.formatRange(new Date(from), new Date(to));
}
