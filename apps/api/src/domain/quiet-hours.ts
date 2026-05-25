import { DateTime } from 'luxon';

export function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function isWithinQuietHours(
  startTime: string,
  endTime: string,
  timezone: string,
  datetimeUtc: string,
): boolean {
  const local = DateTime.fromISO(datetimeUtc, { zone: 'utc' }).setZone(timezone);
  if (!local.isValid) {
    return false;
  }

  const currentMinutes = local.hour * 60 + local.minute;
  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);

  if (startMinutes === endMinutes) {
    return false;
  }

  if (startMinutes < endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes < endMinutes;
  }

  return currentMinutes >= startMinutes || currentMinutes < endMinutes;
}
