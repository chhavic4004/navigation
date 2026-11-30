import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertBookable, clinicCalendarDate, clinicHour, clinicTimeZone, clinicWeekday, publishedTimes } from "../lib/appointmentRules.ts";

const kolkata = "Asia/Kolkata";

describe("clinic timezone", () => {
  it("uses a configured timezone and defaults only when it is missing or invalid", () => {
    assert.equal(clinicTimeZone({ timezone: "Pacific/Auckland" }), "Pacific/Auckland");
    assert.equal(clinicTimeZone({}), kolkata);
    assert.equal(clinicTimeZone(null), kolkata);
    assert.equal(clinicTimeZone({ timezone: "Not/AZone" }), kolkata);
  });

  it("keeps the clinic calendar date after UTC has moved to the next day", () => {
    const now = new Date("2026-06-02T20:30:00.000Z");
    assert.equal(clinicCalendarDate("UTC", now), "2026-06-02");
    assert.equal(clinicCalendarDate(kolkata, now), "2026-06-03");
  });

  it("reads the weekday from noon in the clinic zone", () => {
    assert.equal(clinicWeekday("2026-06-01", kolkata), "monday");
    assert.equal(clinicWeekday("2026-06-01", "Pacific/Pago_Pago"), "monday");
    assert.deepEqual(publishedTimes({ weeklySlots: { monday: ["09:00"] } }, "2026-06-01", "Pacific/Kiritimati"), ["09:00"]);
    assert.deepEqual(publishedTimes({ weeklySlots: { tuesday: ["09:00"] } }, "2026-06-02", kolkata), ["09:00"]);
  });

  it("rejects a wall time that is already past in the clinic and still future in UTC", () => {
    const now = new Date("2026-06-02T03:00:00.000Z");
    assert.throws(() => assertBookable({ slots: ["08:00"] }, "2026-06-02", "08:00", now, kolkata), /PAST/);
    assert.equal(assertBookable({ slots: ["09:00"] }, "2026-06-02", "09:00", now, kolkata), "09:00");
  });

  it("allows the next clinic morning after UTC midnight and rejects the previous clinic evening", () => {
    const now = new Date("2026-06-02T20:30:00.000Z");
    assert.throws(() => assertBookable({ slots: ["23:00"] }, "2026-06-02", "23:00", now, kolkata), /PAST/);
    assert.equal(assertBookable({ weeklySlots: { wednesday: ["09:00"] } }, "2026-06-03", "09:00", now, kolkata), "09:00");
  });

  it("buckets a queue arrival by the clinic hour", () => {
    const arrived = new Date("2026-06-02T04:30:00.000Z");
    assert.equal(clinicHour(arrived, kolkata), 10);
    assert.equal(clinicHour(arrived, "UTC"), 4);
  });
});
