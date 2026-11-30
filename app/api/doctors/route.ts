import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb } from "@/lib/firebaseAdmin";
import { assertScheduleEditor, clinicTimeZone, sanitizeVerifiedLocation, sanitizeWeeklySlots } from "@/lib/appointmentRules";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = await getAdminAuth().verifyIdToken(
      authorization.substring(7),
      true
    );

    const db = getAdminDb();
    const userSnap = await db.collection("users").doc(decoded.uid).get();

    if (!userSnap.exists) {
      return NextResponse.json({ error: "Profile not found" }, { status: 403 });
    }

    const user = userSnap.data()!;

    if (!["admin", "patient", "receptionist", "doctor"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const snapshot = await db.collection("doctors")
      .where("active", "==", true)
      .get();

    const doctors = snapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((doctor: any) => {
        if (user.role === "admin") return true;

        if (user.role === "patient") {
          return doctor.available !== false;
        }

        if (user.role === "receptionist") {
          return doctor.clinicId === user.clinicId;
        }

        return doctor.id === user.doctorId;
      });

    const clinicIds = [...new Set(doctors.map((doctor: any) => doctor.clinicId).filter((id): id is string => typeof id === "string" && id.length > 0))];
    const zones = new Map<string, string>();
    if (clinicIds.length > 0) {
      const clinics = await db.getAll(...clinicIds.map((id) => db.collection("clinics").doc(id)));
      clinics.forEach((clinic) => zones.set(clinic.id, clinicTimeZone(clinic.data())));
    }

    return NextResponse.json({
      doctors: doctors.map((doctor: any) => ({
        ...doctor,
        timezone: zones.get(String(doctor.clinicId || "")) ?? clinicTimeZone(null),
      })),
    });
  } catch (error) {
    console.error("Doctors API error:", error);
    return NextResponse.json(
      { error: "Unable to fetch doctors" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = await getAdminAuth().verifyIdToken(authorization.substring(7), true);
    const db = getAdminDb();
    const userSnap = await db.collection("users").doc(decoded.uid).get();

    if (!userSnap.exists) {
      return NextResponse.json({ error: "Profile not found" }, { status: 403 });
    }

    const user = userSnap.data()!;
    if (!["doctor", "receptionist", "admin"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const targetDoctorId =
      user.role === "doctor"
        ? user.doctorId
        : typeof body.doctorId === "string"
        ? body.doctorId.trim()
        : "";

    if (!targetDoctorId) {
      return NextResponse.json({ error: "Doctor ID is required." }, { status: 400 });
    }

    const doctorRef = db.collection("doctors").doc(targetDoctorId);
    const doctorSnap = await doctorRef.get();

    if (!doctorSnap.exists) {
      return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
    }

    const doctor = doctorSnap.data()!;

    // Clinic-level access control for receptionists
    if (user.role === "receptionist" && doctor.clinicId !== user.clinicId) {
      return NextResponse.json({ error: "Forbidden: Cannot update doctor from another clinic." }, { status: 403 });
    }

    const updateData: Record<string, any> = {
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (typeof body.available === "boolean") {
      updateData.available = body.available;
    }

    if (body.avgMinutes !== undefined) {
      const avgMinutes = Number(body.avgMinutes);
      if (isNaN(avgMinutes) || avgMinutes < 1 || avgMinutes > 120) {
        return NextResponse.json({ error: "Average consultation minutes must be between 1 and 120." }, { status: 400 });
      }
      updateData.avgMinutes = avgMinutes;
    }

    const verifiedKeys = ["weeklySlots", "slots", "roomNumber", "floor", "department"] as const;
    const touchesVerified = verifiedKeys.some((key) => body[key] !== undefined);
    if (touchesVerified) {
      try {
        assertScheduleEditor(user.role);
      } catch {
        return NextResponse.json({ error: "Only an admin can update a doctor's schedule or location." }, { status: 403 });
      }
      if (body.weeklySlots !== undefined) {
        updateData.weeklySlots = sanitizeWeeklySlots(body.weeklySlots);
        updateData.slots = FieldValue.delete();
      }
      Object.assign(updateData, sanitizeVerifiedLocation({
        department: body.department,
        roomNumber: body.roomNumber,
        floor: body.floor,
      }));
    }

    await doctorRef.update(updateData);

    return NextResponse.json({ success: true, message: "Doctor profile updated successfully." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "INVALID_SCHEDULE") {
      return NextResponse.json({ error: "Enter weekday names and valid times, such as 09:00." }, { status: 400 });
    }
    if (message === "INVALID_LOCATION") {
      return NextResponse.json({ error: "Enter a department, room number, and floor." }, { status: 400 });
    }
    console.error("Doctor update error:", error);
    return NextResponse.json({ error: "Failed to update doctor profile." }, { status: 500 });
  }
}