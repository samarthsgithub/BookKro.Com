// The API only accepts full UTC ISO 8601 timestamps. Browser date inputs work in the user's
// local time without a zone, so convert at the edge in both directions.

function pad(value: number) {
  return String(value).padStart(2, '0');
}

/** "2026-06-01T20:00" (local, from <input type="datetime-local">) → UTC ISO. */
export function localDateTimeToIso(value: string): string {
  return new Date(value).toISOString();
}

/** UTC ISO → "2026-06-01T20:00" in local time, for <input type="datetime-local">. */
export function isoToLocalDateTime(iso: string): string {
  const date = new Date(iso);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/** "2026-06-01" (local, from <input type="date">) → UTC ISO of local midnight starting that day. */
export function startOfLocalDayIso(value: string): string {
  return new Date(`${value}T00:00:00`).toISOString();
}

/** "2026-06-01" (local) → UTC ISO of the last millisecond of that local day, so the day is included. */
export function endOfLocalDayIso(value: string): string {
  return new Date(`${value}T23:59:59.999`).toISOString();
}
