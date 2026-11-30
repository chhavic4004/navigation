import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebaseAdmin";
import { clinicTimeZone, normalizeTime, publishedTimes, slotInstant } from "@/lib/appointmentRules";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function storedText(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return null;
}

export async function GET(request: NextRequest) {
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
    if (!["admin", "patient", "receptionist", "doctor"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const doctorId = request.nextUrl.searchParams.get("doctorId")?.trim() || "";
    const date = request.nextUrl.searchParams.get("date")?.trim() || "";
    if (!doctorId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "A doctor and date are required." }, { status: 400 });
    }

    const doctorSnap = await db.collection("doctors").doc(doctorId).get();
    if (!doctorSnap.exists || doctorSnap.data()?.active === false) {
      return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
    }

    const doctor = doctorSnap.data()!;
    if (user.role === "receptionist" && doctor.clinicId !== user.clinicId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (user.role === "doctor" && doctorId !== user.doctorId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (user.role === "patient" && doctor.available === false) {
      return NextResponse.json({ error: "This doctor is not available." }, { status: 400 });
    }

    const clinicSnap = typeof doctor.clinicId === "string" && doctor.clinicId
      ? await db.collection("clinics").doc(doctor.clinicId).get()
      : null;
    const timeZone = clinicTimeZone(clinicSnap?.data());
    const published = publishedTimes(doctor, date, timeZone);
    const occupied = published.length
      ? await Promise.all(["booked", "checked-in"].map((status) =>
          db.collection("appointments").where("doctorId", "==", doctorId).where("date", "==", date).where("status", "==", status).get()
        ))
      : [];
    const taken = new Set(
      occupied.flatMap((snap) => snap.docs.map((doc) => normalizeTime(doc.data().time)).filter((time): time is string => Boolean(time)))
    );
    const now = new Date();
    const slots = published
      .filter((time) => {
        const when = slotInstant(date, time, timeZone);
        return !taken.has(time) && !Number.isNaN(when.getTime()) && when.getTime() > now.getTime();
      })
      .map((time) => ({ time }));

    return NextResponse.json({
      published: published.length > 0,
      timezone: timeZone,
      slots,
      roomNumber: storedText(doctor.roomNumber, doctor.room),
      floor: storedText(doctor.floor, doctor.floorNumber),
    });
  } catch (error) {
    console.error("Doctor slots API error:", error);
    return NextResponse.json({ error: "Unable to load appointment slots." }, { status: 500 });
  }
}
