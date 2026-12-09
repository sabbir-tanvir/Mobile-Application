/**
 * Formats an ISO date string into a user-friendly date format.
 * Example: "2026-09-12" -> "Sat, Sep 12, 2026"
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}

/**
 * Formats time from HH:mm or full timestamp.
 * Example: "18:00" -> "6:00 PM"
 */
export function formatTime(timeStr: string | null | undefined): string {
  if (!timeStr) return "";
  const parts = timeStr.split(":");
  if (parts.length >= 2) {
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${ampm}`;
  }
  return timeStr;
}

/**
 * Formats a numeric hour (supports 0.5 half-hour increments like 19.5 -> "7:30 PM" and 24 -> "12:00 AM").
 */
export function formatHourSlot(hourNum: number | null | undefined): string {
  if (hourNum === null || hourNum === undefined || isNaN(Number(hourNum))) return "";
  const num = Number(hourNum);
  const h = Math.floor(num) % 24;
  const m = Math.round((num - Math.floor(num)) * 60);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  const mins = String(m).padStart(2, "0");
  return `${h12}:${mins} ${ampm}`;
}

/**
 * Returns today's date formatted as YYYY-MM-DD.
 */
export function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
