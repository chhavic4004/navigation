import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertBookable, assertScheduleEditor, occupiesSlot, publishedTimes, sanitizeVerifiedLocation, sanitizeWeeklySlots, transition } from "../lib/appointmentRules.ts";

const future = new Date("2026-01-01T00:00:00");
const doctor = { slots: ["10:00 AM", "11:30 AM"] };

describe("published times", () => {
  it("accepts a published future time and normalizes it", () => {
    assert.equal(assertBookable(doctor, "2026-06-02", "10:00 AM", future), "10:00");
  });

  it("rejects an arbitrary time and a doctor with no published list", () => {
    assert.throws(() => assertBookable(doctor, "2026-06-02", "15:00", future), /TIME_UNAVAILABLE/);
    assert.throws(() => assertBookable({}, "2026-06-02", "10:00", future), /NOT_PUBLISHED/);
    assert.throws(() => assertBookable({ weeklySlots: { tuesday: ["09:00"] } }, "2026-06-02", "10:00", future), /TIME_UNAVAILABLE/);
    assert.equal(assertBookable({ weeklySlots: { tuesday: ["09:00"] } }, "2026-06-02", "09:00", future), "09:00");
  });

  it("rejects a published time that is already past", () => {
    assert.throws(() => assertBookable(doctor, "2026-06-02", "10:00", new Date("2026-06-02T04:30:00.000Z")), /PAST/);
  });
});

describe("status transitions", () => {
  it("checks in a booking and keeps the slot", () => {
    assert.deepEqual(transition("booked", "check-in"), { status: "checked-in", slot: "hold" });
    assert.equal(occupiesSlot("checked-in"), true);
  });

  it("releases the slot on cancel or complete from booked or checked-in", () => {
    assert.deepEqual(transition("booked", "cancel"), { status: "cancelled", slot: "release" });
    assert.deepEqual(transition("checked-in", "cancel"), { status: "cancelled", slot: "release" });
    assert.deepEqual(transition("checked-in", "complete"), { status: "completed", slot: "release" });
    assert.equal(occupiesSlot("cancelled"), false);
    assert.equal(occupiesSlot("completed"), false);
  });

  it("rejects invalid transitions and reschedule after check-in", () => {
    assert.throws(() => transition("checked-in", "check-in"), /INVALID_TRANSITION/);
    assert.throws(() => transition("cancelled", "complete"), /ALREADY_CLOSED/);
    assert.throws(() => transition("completed", "cancel"), /ALREADY_CLOSED/);
    assert.throws(() => transition("checked-in", "reschedule"), /CANNOT_MODIFY_FINISHED/);
    assert.deepEqual(transition("booked", "reschedule"), { status: "booked", slot: "move" });
  });
});

describe("doctor schedule", () => {
  it("lets only an admin save a weekly schedule and verified location", () => {
    assert.doesNotThrow(() => assertScheduleEditor("admin"));
    assert.throws(() => assertScheduleEditor("doctor"), /FORBIDDEN/);
    assert.throws(() => assertScheduleEditor("receptionist"), /FORBIDDEN/);
    const weekly = sanitizeWeeklySlots({ Monday: ["9:00 AM", "09:30"], friday: ["14:00"] });
    assert.deepEqual(weekly.monday, ["09:00", "09:30"]);
    assert.throws(() => sanitizeWeeklySlots({ funday: ["09:00"] }), /INVALID_SCHEDULE/);
    assert.deepEqual(sanitizeVerifiedLocation({ department: "Cardiology", roomNumber: "204", floor: "2" }), {
      department: "Cardiology",
      roomNumber: "204",
      floor: "2",
    });
    assert.throws(() => sanitizeVerifiedLocation({ roomNumber: "Room 204!" }), /INVALID_LOCATION/);
  });

  it("publishes the saved weekday slots through the availability rules", () => {
    const weekly = sanitizeWeeklySlots({ tuesday: ["10:00", "11:30"] });
    assert.deepEqual(publishedTimes({ weeklySlots: weekly }, "2026-06-02"), ["10:00", "11:30"]);
    assert.equal(assertBookable({ weeklySlots: weekly }, "2026-06-02", "10:00", new Date("2026-01-01T00:00:00")), "10:00");
    assert.throws(() => assertBookable({ weeklySlots: weekly }, "2026-06-02", "15:00", new Date("2026-01-01T00:00:00")), /TIME_UNAVAILABLE/);
  });
});

describe("double-booking", () => {
  function claim(status: string | null) {
    if (status && occupiesSlot(status)) throw new Error("SLOT_TAKEN");
    return "booked";
  }

  it("blocks a second booking while the slot is booked or checked in", () => {
    assert.throws(() => claim("booked"), /SLOT_TAKEN/);
    assert.throws(() => claim("checked-in"), /SLOT_TAKEN/);
  });

  it("allows a booking after the slot is released", () => {
    const released = transition("checked-in", "complete");
    assert.equal(released.slot, "release");
    assert.equal(claim(released.status), "booked");
    assert.equal(claim("cancelled"), "booked");
    assert.equal(claim(null), "booked");
  });
});
