import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyPatientSearch,
  assertDoctorTreatsPatient,
  doctorClinicId,
  medicalRecordReadScope,
  patientsForActor,
  prescriptionReadScope,
  type CareDb,
} from "../lib/careAccess.ts";

type Row = Record<string, unknown> & { id: string };

function db(seed: Record<string, Row[]>): CareDb {
  return {
    collection(name: string) {
      const rows = seed[name] ?? [];
      return {
        where(field: string, op: "==", value: string) {
          if (op !== "==") throw new Error(`unsupported ${op}`);
          return {
            get: async () => ({
              docs: rows
                .filter((row) => row[field] === value)
                .map((row) => ({ id: row.id, exists: true, data: () => row })),
            }),
          };
        },
        doc(id: string) {
          return {
            get: async () => {
              const row = rows.find((item) => item.id === id);
              return { id, exists: Boolean(row), data: () => row };
            },
          };
        },
      };
    },
  };
}

const clinic = db({
  users: [
    { id: "p1", role: "patient", name: "Ananya Sharma", email: "ananya@demo.qurely", phone: "9000000001", clinicId: "c1" },
    { id: "p2", role: "patient", name: "Rahul Verma", email: "rahul@demo.qurely", phone: "9000000002" },
    { id: "walkin_c2", role: "patient", name: "Walk In", email: "walkin_c2@walkin.qurely", clinicId: "c2" },
  ],
  doctors: [
    { id: "doc-1", clinicId: "c1" },
    { id: "doc-2", clinicId: "c2" },
  ],
  appointments: [
    { id: "a1", patientId: "p1", doctorId: "doc-1", clinicId: "c1" },
  ],
  queueTokens: [
    { id: "q1", patientId: "p2", doctorId: "doc-2", clinicId: "c2" },
  ],
  medicalRecords: [
    { id: "m1", patientId: "p1", doctorId: "doc-1", clinicId: "c1" },
    { id: "m2", patientId: "p2", doctorId: "doc-2", clinicId: "c2" },
  ],
  prescriptions: [
    { id: "rx1", patientId: "p1", doctorId: "doc-1", clinicId: "c1" },
    { id: "rx2", patientId: "p2", doctorId: "doc-2", clinicId: "c2" },
  ],
});

const doctor1 = { role: "doctor", doctorId: "doc-1", clinicId: "c1" };
const doctor2 = { role: "doctor", doctorId: "doc-2", clinicId: "c2" };
const admin = { role: "admin" };
const patient = { role: "patient" };
const desk1 = { role: "receptionist", clinicId: "c1" };
const desk2 = { role: "receptionist", clinicId: "c2" };

describe("medical records", () => {
  it("lets a patient read only through the self scope", async () => {
    assert.deepEqual(await medicalRecordReadScope(clinic, patient, ""), { scope: "self" });
    assert.deepEqual(await medicalRecordReadScope(clinic, patient, "p2"), { scope: "self" });
  });

  it("lets a treating doctor read that patient and rejects everyone else", async () => {
    assert.deepEqual(await medicalRecordReadScope(clinic, doctor1, "p1"), { scope: "patient", patientId: "p1" });
    await assert.rejects(() => medicalRecordReadScope(clinic, doctor1, "p2"), /FORBIDDEN/);
    await assert.rejects(() => medicalRecordReadScope(clinic, doctor1, ""), /FORBIDDEN/);
    await assert.rejects(() => medicalRecordReadScope(clinic, desk1, "p1"), /FORBIDDEN/);
  });

  it("lets an admin read one patient or the whole collection", async () => {
    assert.deepEqual(await medicalRecordReadScope(clinic, admin, ""), { scope: "all" });
    assert.deepEqual(await medicalRecordReadScope(clinic, admin, "p2"), { scope: "patient", patientId: "p2" });
  });

  it("rejects a doctor write when there is no care link", async () => {
    await assert.rejects(() => assertDoctorTreatsPatient(clinic, doctor1, "p2"), /FORBIDDEN/);
    await assert.doesNotReject(() => assertDoctorTreatsPatient(clinic, doctor1, "p1"));
    await assert.doesNotReject(() => assertDoctorTreatsPatient(clinic, admin, "p2"));
    await assert.rejects(() => assertDoctorTreatsPatient(clinic, patient, "p1"), /FORBIDDEN/);
  });
});

describe("patient directory", () => {
  it("returns only patients linked to the doctor", async () => {
    const patients = await patientsForActor(clinic, doctor1);
    assert.deepEqual(patients.map((item) => item.id), ["p1"]);
  });

  it("returns the clinic's patients to reception and not another clinic", async () => {
    const own = await patientsForActor(clinic, desk1);
    const other = await patientsForActor(clinic, desk2);
    assert.deepEqual(own.map((item) => item.id), ["p1"]);
    assert.deepEqual(other.map((item) => item.id).sort(), ["p2", "walkin_c2"]);
  });

  it("does not let a search escape the caller's patient set", async () => {
    const visible = await patientsForActor(clinic, doctor1);
    const found = applyPatientSearch(visible, "rahul");
    assert.deepEqual(found, []);
    assert.equal(applyPatientSearch(visible, "ananya").length, 1);
  });

  it("lets an admin list patients and rejects a patient caller", async () => {
    const patients = await patientsForActor(clinic, admin);
    assert.deepEqual(patients.map((item) => item.id).sort(), ["p1", "p2", "walkin_c2"]);
    await assert.rejects(() => patientsForActor(clinic, patient), /FORBIDDEN/);
    await assert.rejects(() => patientsForActor(clinic, { role: "doctor" }), /FORBIDDEN/);
    await assert.rejects(() => patientsForActor(clinic, { role: "receptionist" }), /FORBIDDEN/);
  });
});

describe("prescriptions", () => {
  it("limits a doctor to their own list or a patient they treat", async () => {
    assert.deepEqual(await prescriptionReadScope(clinic, doctor1, ""), { scope: "doctor", doctorId: "doc-1" });
    assert.deepEqual(await prescriptionReadScope(clinic, doctor1, "p1"), { scope: "patient", patientId: "p1" });
    await assert.rejects(() => prescriptionReadScope(clinic, doctor1, "p2"), /FORBIDDEN/);
    await assert.rejects(() => prescriptionReadScope(clinic, desk1, "p1"), /FORBIDDEN/);
  });

  it("keeps patient and admin reads in their existing scopes", async () => {
    assert.deepEqual(await prescriptionReadScope(clinic, patient, "p2"), { scope: "self" });
    assert.deepEqual(await prescriptionReadScope(clinic, admin, ""), { scope: "all" });
    assert.deepEqual(await prescriptionReadScope(clinic, admin, "p2"), { scope: "patient", patientId: "p2" });
  });

  it("allows a write for a queue relationship and keeps the caller's doctor id", async () => {
    await assert.doesNotReject(() => assertDoctorTreatsPatient(clinic, doctor2, "p2"));
    await assert.rejects(() => assertDoctorTreatsPatient(clinic, doctor2, "p1"), /FORBIDDEN/);
    assert.equal(await doctorClinicId(clinic, { role: "doctor", doctorId: "doc-1" }), "c1");
  });
});
