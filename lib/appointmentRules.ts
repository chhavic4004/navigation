export type SlotEffect = "hold" | "release" | "move";
export type AppointmentAction = "check-in" | "cancel" | "complete" | "reschedule";

export function normalizeTime(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?:\s*([AP]M))?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();
  if (minutes > 59) return null;
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === "PM" && hours !== 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
  } else if (hours > 23) {
    return null;
  }
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export const DEFAULT_CLINIC_TIMEZONE = "Asia/Kolkata";

export function clinicTimeZone(clinic?: { timezone?: unknown } | null): string {
  const raw = typeof clinic?.timezone === "string" ? clinic.timezone.trim() : "";
  if (!raw) return DEFAULT_CLINIC_TIMEZONE;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: raw }).format(0);
    return raw;
  } catch {
    return DEFAULT_CLINIC_TIMEZONE;
  }
}

export function resolveTimeZone(timeZone?: string | null): string {
  return clinicTimeZone(timeZone ? { timezone: timeZone } : null);
}

function wallParts(instant: Date, timeZone: string) {
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const parts = Object.fromEntries(formatted.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  const hour = Number(parts.hour);
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: hour === 24 ? 0 : hour,
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

export function zonedInstant(date: string, time: string, timeZone = DEFAULT_CLINIC_TIMEZONE): Date {
  const day = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const clock = time.match(/^(\d{2}):(\d{2})$/);
  if (!day || !clock) return new Date(NaN);
  const year = Number(day[1]);
  const month = Number(day[2]);
  const dateNumber = Number(day[3]);
  const hour = Number(clock[1]);
  const minute = Number(clock[2]);
  const zone = resolveTimeZone(timeZone);
  let utc = Date.UTC(year, month - 1, dateNumber, hour, minute, 0);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const wall = wallParts(new Date(utc), zone);
    const delta = Date.UTC(year, month - 1, dateNumber, hour, minute, 0) - Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute, wall.second);
    if (delta === 0) break;
    utc += delta;
  }
  return new Date(utc);
}

export function clinicCalendarDate(timeZone?: string | null, now = new Date()): string {
  const wall = wallParts(now, resolveTimeZone(timeZone));
  return `${String(wall.year).padStart(4, "0")}-${String(wall.month).padStart(2, "0")}-${String(wall.day).padStart(2, "0")}`;
}

export function clinicHour(instant: Date, timeZone?: string | null): number {
  return wallParts(instant, resolveTimeZone(timeZone)).hour;
}

export function clinicWeekday(date: string, timeZone?: string | null): string {
  const zone = resolveTimeZone(timeZone);
  return new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "long" }).format(zonedInstant(date, "12:00", zone)).toLowerCase();
}

const WEEK_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export function assertScheduleEditor(role: unknown): void {
  if (role !== "admin") throw new Error("FORBIDDEN");
}

export function sanitizeWeeklySlots(value: unknown): Record<string, string[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("INVALID_SCHEDULE");
  const entries = Object.entries(value as Record<string, unknown>);
  if (!entries.length) throw new Error("INVALID_SCHEDULE");
  const out: Record<string, string[]> = {};
  for (const [day, times] of entries) {
    const key = day.toLowerCase();
    if (!WEEK_DAYS.includes(key) || !Array.isArray(times) || times.length === 0 || times.length > 24) {
      throw new Error("INVALID_SCHEDULE");
    }
    const normalized = times.map(normalizeTime);
    if (normalized.some((time) => !time)) throw new Error("INVALID_SCHEDULE");
    out[key] = [...new Set(normalized as string[])].sort();
  }
  return out;
}

export function sanitizeVerifiedLocation(input: { department?: unknown; roomNumber?: unknown; floor?: unknown }): {
  department?: string;
  roomNumber?: string;
  floor?: string;
} {
  const out: { department?: string; roomNumber?: string; floor?: string } = {};
  if (input.department !== undefined) {
    if (typeof input.department !== "string" || input.department.trim().length < 2 || input.department.trim().length > 80) {
      throw new Error("INVALID_LOCATION");
    }
    out.department = input.department.trim();
  }
  if (input.roomNumber !== undefined) {
    if (typeof input.roomNumber !== "string" || !/^[A-Za-z0-9 ./-]{1,20}$/.test(input.roomNumber.trim())) {
      throw new Error("INVALID_LOCATION");
    }
    out.roomNumber = input.roomNumber.trim();
  }
  if (input.floor !== undefined) {
    const floor = String(input.floor).trim();
    if (!/^(?:[0-9]{1,2}|ground|g)$/i.test(floor)) throw new Error("INVALID_LOCATION");
    out.floor = /^ground$/i.test(floor) ? "0" : floor.toUpperCase() === "G" ? "0" : floor;
  }
  return out;
}

function timeList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map(normalizeTime).filter((time): time is string => Boolean(time)))].sort();
}

export function publishedTimes(
  doctor: { slots?: unknown; weeklySlots?: unknown; availability?: unknown },
  date: string,
  timeZone = DEFAULT_CLINIC_TIMEZONE
): string[] {
  const direct = timeList(doctor.slots);
  if (direct.length) return direct;
  const weekly = doctor.weeklySlots ?? doctor.availability;
  if (!weekly || typeof weekly !== "object" || Array.isArray(weekly)) return [];
  const day = clinicWeekday(date, timeZone);
  const titled = day.charAt(0).toUpperCase() + day.slice(1);
  const record = weekly as Record<string, unknown>;
  return timeList(record[day] ?? record[titled] ?? record[day.slice(0, 3)]);
}

export function slotInstant(date: string, time: string, timeZone = DEFAULT_CLINIC_TIMEZONE): Date {
  const normalized = normalizeTime(time);
  if (!normalized) return new Date(NaN);
  return zonedInstant(date, normalized, resolveTimeZone(timeZone));
}

export function assertBookable(
  doctor: { slots?: unknown; weeklySlots?: unknown; availability?: unknown } | undefined,
  date: string,
  time: string,
  now = new Date(),
  timeZone = DEFAULT_CLINIC_TIMEZONE
): string {
  const zone = resolveTimeZone(timeZone);
  const published = publishedTimes(doctor ?? {}, date, zone);
  if (!published.length) throw new Error("NOT_PUBLISHED");
  const normalized = normalizeTime(time);
  if (!normalized || !published.includes(normalized)) throw new Error("TIME_UNAVAILABLE");
  const when = slotInstant(date, normalized, zone);
  if (Number.isNaN(when.getTime()) || when.getTime() <= now.getTime()) throw new Error("PAST");
  return normalized;
}

export function occupiesSlot(status: unknown): boolean {
  return status === "booked" || status === "checked-in";
}

export function slotDocumentId(doctorId: string, date: string, time: string): string {
  const normalized = normalizeTime(time) ?? time;
  return [encodeURIComponent(doctorId), date, normalized.replace(":", "-")].join("_");
}

export function transition(current: unknown, action: AppointmentAction): { status: string; slot: SlotEffect } {
  if (action === "check-in") {
    if (current !== "booked") throw new Error("INVALID_TRANSITION");
    return { status: "checked-in", slot: "hold" };
  }
  if (action === "cancel") {
    if (!occupiesSlot(current)) throw new Error("ALREADY_CLOSED");
    return { status: "cancelled", slot: "release" };
  }
  if (action === "complete") {
    if (!occupiesSlot(current)) throw new Error("ALREADY_CLOSED");
    return { status: "completed", slot: "release" };
  }
  if (action === "reschedule") {
    if (current !== "booked") throw new Error("CANNOT_MODIFY_FINISHED");
    return { status: "booked", slot: "move" };
  }
  throw new Error("INVALID_ACTION");
}
