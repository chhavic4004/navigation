// Authorization for clinical reads and the patient directory.
// A doctor is treating a patient when an appointment, queue token,
// medical record, or prescription already ties that patientId to their doctorId.
// Lookups use a single equality filter so they do not need extra composite indexes.

type DocData = Record<string, unknown>;

export type CareDoc = {
  id: string;
  exists: boolean;
  data: () => DocData | undefined;
};

export type CareQuery = {
  get: () => Promise<{ docs: CareDoc[] }>;
};

export type CareCollection = {
  where: (field: string, op: "==", value: string) => CareQuery;
  doc: (id: string) => { get: () => Promise<CareDoc> };
};

export type CareDb = {
  collection: (name: string) => CareCollection;
};

export type StaffProfile = {
  role?: string;
  doctorId?: string;
  clinicId?: string;
};

const LINK_COLLECTIONS = ["appointments", "queueTokens", "medicalRecords", "prescriptions"] as const;

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

async function rowsWhere(db: CareDb, collection: string, field: string, value: string): Promise<DocData[]> {
  const snap = await db.collection(collection).where(field, "==", value).get();
  return snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() ?? {}) }));
}

export async function doctorTreatsPatient(db: CareDb, doctorId: string, patientId: string): Promise<boolean> {
  if (!doctorId || !patientId) return false;

  const groups = await Promise.all(
    LINK_COLLECTIONS.map((collection) => rowsWhere(db, collection, "patientId", patientId))
  );

  return groups.some((rows) => rows.some((row) => row.doctorId === doctorId));
}

export async function assertDoctorTreatsPatient(db: CareDb, user: StaffProfile, patientId: string): Promise<void> {
  if (!patientId) throw new Error("PATIENT_REQUIRED");
  if (user.role === "admin") return;
  if (user.role !== "doctor" || !user.doctorId) throw new Error("FORBIDDEN");

  const allowed = await doctorTreatsPatient(db, user.doctorId, patientId);
  if (!allowed) throw new Error("FORBIDDEN");
}

export async function doctorClinicId(db: CareDb, user: StaffProfile): Promise<string> {
  if (user.clinicId) return user.clinicId;
  if (!user.doctorId) return "";

  const snap = await db.collection("doctors").doc(user.doctorId).get();
  return snap.exists ? text(snap.data()?.clinicId) : "";
}

export type ReadScope =
  | { scope: "self" }
  | { scope: "all" }
  | { scope: "doctor"; doctorId: string }
  | { scope: "patient"; patientId: string };

export async function medicalRecordReadScope(
  db: CareDb,
  user: StaffProfile,
  requestedPatientId: string
): Promise<ReadScope> {
  if (user.role === "patient") return { scope: "self" };

  if (user.role === "admin") {
    return requestedPatientId ? { scope: "patient", patientId: requestedPatientId } : { scope: "all" };
  }

  if (user.role !== "doctor" || !user.doctorId || !requestedPatientId) {
    throw new Error("FORBIDDEN");
  }

  await assertDoctorTreatsPatient(db, user, requestedPatientId);
  return { scope: "patient", patientId: requestedPatientId };
}

export async function prescriptionReadScope(
  db: CareDb,
  user: StaffProfile,
  requestedPatientId: string
): Promise<ReadScope> {
  if (user.role === "patient") return { scope: "self" };

  if (user.role === "admin") {
    return requestedPatientId ? { scope: "patient", patientId: requestedPatientId } : { scope: "all" };
  }

  if (user.role !== "doctor" || !user.doctorId) throw new Error("FORBIDDEN");

  if (!requestedPatientId) return { scope: "doctor", doctorId: user.doctorId };

  await assertDoctorTreatsPatient(db, user, requestedPatientId);
  return { scope: "patient", patientId: requestedPatientId };
}

async function patientIdsForDoctor(db: CareDb, doctorId: string): Promise<string[]> {
  const groups = await Promise.all(
    LINK_COLLECTIONS.map((collection) => rowsWhere(db, collection, "doctorId", doctorId))
  );

  return [...new Set(groups.flat().map((row) => text(row.patientId)).filter(Boolean))];
}

async function patientIdsForClinic(db: CareDb, clinicId: string): Promise<string[]> {
  const [appointments, tokens, clinicUsers] = await Promise.all([
    rowsWhere(db, "appointments", "clinicId", clinicId),
    rowsWhere(db, "queueTokens", "clinicId", clinicId),
    rowsWhere(db, "users", "clinicId", clinicId),
  ]);

  const ids = new Set<string>();

  for (const row of [...appointments, ...tokens]) {
    const patientId = text(row.patientId);
    if (patientId) ids.add(patientId);
  }

  for (const row of clinicUsers) {
    if (row.role === "patient" && text(row.id)) ids.add(text(row.id));
  }

  return [...ids];
}

async function loadPatients(db: CareDb, ids: string[]): Promise<DocData[]> {
  const docs = await Promise.all(ids.map((id) => db.collection("users").doc(id).get()));

  return docs
    .filter((doc) => doc.exists && doc.data()?.role === "patient")
    .map((doc) => ({ id: doc.id, ...(doc.data() ?? {}) }));
}

export async function patientsForActor(db: CareDb, user: StaffProfile): Promise<DocData[]> {
  if (user.role === "admin") {
    const snap = await db.collection("users").where("role", "==", "patient").get();
    return snap.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() ?? {}) }) as DocData)
      .filter((patient) => patient["role"] === "patient");
  }

  if (user.role === "doctor") {
    if (!user.doctorId) throw new Error("FORBIDDEN");
    return loadPatients(db, await patientIdsForDoctor(db, user.doctorId));
  }

  if (user.role === "receptionist") {
    if (!user.clinicId) throw new Error("FORBIDDEN");
    return loadPatients(db, await patientIdsForClinic(db, user.clinicId));
  }

  throw new Error("FORBIDDEN");
}

export function applyPatientSearch(patients: DocData[], search: string): DocData[] {
  const query = search.toLowerCase().trim();
  if (!query) return patients;

  return patients.filter((patient) =>
    text(patient.name).toLowerCase().includes(query) ||
    text(patient.email).toLowerCase().includes(query) ||
    text(patient.phone).toLowerCase().includes(query)
  );
}
