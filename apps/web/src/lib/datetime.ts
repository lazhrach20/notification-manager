/** Convert `datetime-local` value (local timezone) to ISO 8601 UTC. */
export function datetimeLocalToIso(local: string): string {
  if (!local) {
    throw new Error("datetime is required");
  }
  const d = new Date(local);
  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid datetime");
  }
  return d.toISOString();
}

/** Display UTC ISO in `datetime-local` input (browser local TZ). */
export function isoToDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "";
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
