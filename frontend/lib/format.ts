import { format, isToday, isTomorrow, parseISO } from "date-fns";

export function formatDateTime(value?: string | null) {
  if (!value) return "No due date";
  const date = parseISO(value);
  return format(date, "MMM d, yyyy p");
}

export function formatShortDate(value?: string | null) {
  if (!value) return "No due date";
  const date = parseISO(value);

  if (isToday(date)) return `Today, ${format(date, "p")}`;
  if (isTomorrow(date)) return `Tomorrow, ${format(date, "p")}`;

  return format(date, "MMM d");
}

export function toLocalDateTimeInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}
