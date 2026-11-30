import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { queueView, type QueueRow } from "../lib/queuePosition.ts";

const mine: QueueRow = { id: "me", number: 105, doctorId: "d1", clinicId: "c1", status: "waiting", priority: false };
const context: QueueRow[] = [
  { id: "s", number: 101, doctorId: "d1", clinicId: "c1", status: "serving" },
  { id: "a", number: 102, doctorId: "d1", clinicId: "c1", status: "waiting" },
  { id: "other", number: 103, doctorId: "d2", clinicId: "c1", status: "waiting" },
  mine,
];

describe("queue position", () => {
  it("counts people ahead from the clinic queue, not only the patient's token", () => {
    const [view] = queueView([mine], context, new Map([["d1", 8]]));
    assert.equal(view.patientsAhead, 2);
    assert.equal(view.estimatedWaitMinutes, 16);
    assert.equal(view.nowServing, 101);
    const [alone] = queueView([mine], [mine]);
    assert.equal(alone.patientsAhead, 0);
    assert.equal(alone.nowServing, null);
  });

  it("updates position when another token is called, completed, or cancelled", () => {
    const called = context.map((item) => item.id === "a" ? { ...item, status: "serving" } : item);
    assert.equal(queueView([mine], called)[0].patientsAhead, 2);
    assert.equal(queueView([mine], called)[0].nowServing, 101);
    const done = context.map((item) => item.id === "a" ? { ...item, status: "completed" } : item.id === "s" ? { ...item, status: "completed" } : item);
    const after = queueView([mine], done)[0];
    assert.equal(after.patientsAhead, 0);
    assert.equal(after.nowServing, null);
    const cancelled = context.map((item) => item.id === "a" ? { ...item, status: "cancelled" } : item);
    assert.equal(queueView([mine], cancelled)[0].patientsAhead, 1);
  });
});
