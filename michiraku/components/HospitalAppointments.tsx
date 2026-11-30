"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Stethoscope } from "lucide-react";
import { auth } from "@/lib/firebase";
import { readJsonResponse } from "@/lib/apiResponse";
import { clinicCalendarDate } from "@/lib/clinicTime";
import { appointmentService } from "@/services/appointments/appointmentService";
import { firebaseAuthService } from "@/services/auth/firebaseAuthService";
import type { Appointment, Doctor, User } from "@/types";

type SlotResponse = {
  published: boolean;
  slots: { time: string }[];
  roomNumber: string | null;
  floor: string | null;
};

function placeOf(doctor: Doctor | undefined, slotPlace?: SlotResponse | null) {
  const roomSource = slotPlace?.roomNumber || doctor?.roomNumber || doctor?.room;
  const floorSource = slotPlace?.floor ?? doctor?.floor ?? doctor?.floorNumber;
  const room = typeof roomSource === "string" && roomSource.trim() ? roomSource.trim() : null;
  const floor = floorSource === undefined || floorSource === null || String(floorSource).trim() === "" ? null : String(floorSource);
  return { room, floor };
}

export default function HospitalAppointments() {
  const [largeText, setLargeText] = useState(false);
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [slots, setSlots] = useState<SlotResponse | null>(null);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<Appointment | null>(null);

  useEffect(() => firebaseAuthService.subscribe(setUser), []);

  useEffect(() => {
    if (!user || user.role === "doctor") return;
    let active = true;
    setLoadingDoctors(true);
    setError("");
    auth.currentUser?.getIdToken().then(async (token) => {
      const response = await fetch("/api/doctors", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const data = await readJsonResponse<{ doctors: Doctor[] }>(response);
      if (active) setDoctors(data.doctors);
    }).catch((err: unknown) => {
      if (active) setError(err instanceof Error ? err.message : "Unable to load doctors.");
    }).finally(() => {
      if (active) setLoadingDoctors(false);
    });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user || !doctorId || !date) {
      setSlots(null);
      return;
    }
    let active = true;
    setLoadingSlots(true);
    setTime("");
    auth.currentUser?.getIdToken().then(async (token) => {
      const response = await fetch(`/api/doctors/slots?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await readJsonResponse<SlotResponse>(response);
      if (active) setSlots(data);
    }).catch((err: unknown) => {
      if (active) {
        setSlots(null);
        setError(err instanceof Error ? err.message : "Unable to load slots.");
      }
    }).finally(() => {
      if (active) setLoadingSlots(false);
    });
    return () => {
      active = false;
    };
  }, [user, doctorId, date]);

  const doctor = doctors.find((item) => item.id === doctorId);
  const place = placeOf(doctor, slots);
  const canBook = user && user.role !== "doctor" && doctor && date && time && reason.trim();

  const book = async () => {
    if (!canBook || !doctor) return;
    setBooking(true);
    setError("");
    try {
      const appointment = await appointmentService.book({
        patientId: user.role === "patient" ? user.id : "",
        patientName: user.role === "patient" ? user.name : undefined,
        doctorId: doctor.id,
        clinicId: doctor.clinicId,
        date,
        time,
        reason: reason.trim(),
      });
      setConfirmation(appointment);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setBooking(false);
    }
  };

  const navigationQuery = new URLSearchParams();
  if (doctor?.clinicId) navigationQuery.set("clinic", doctor.clinicId);
  if (doctor?.name) navigationQuery.set("doctor", doctor.name);
  if (place.room) navigationQuery.set("room", place.room);
  if (place.floor) navigationQuery.set("floor", place.floor);
  const navigationOrigin = process.env.NEXT_PUBLIC_MICHIRAKU_ORIGIN ?? "";
  const navigationText = navigationQuery.toString();
  const navigateHref = `${navigationOrigin}/navigation${navigationText ? `?${navigationText}` : ""}`;

  return (
    <div className={largeText ? "michiraku-root michi-large-text bg-[#f7fafb] text-[#102c49] antialiased" : "michiraku-root bg-[#f7fafb] text-[#102c49] antialiased"}>
      <header className="border-b border-[#e0eaf0] bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/" className="flex min-h-11 items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174b78] text-white"><Stethoscope size={20} aria-hidden="true" /></span>
            <span className="text-xl font-semibold tracking-tight">MichiRaku</span>
          </Link>
          <button type="button" aria-label="Toggle large text" aria-pressed={largeText} onClick={() => setLargeText(!largeText)} className="min-h-11 rounded-md border border-[#cfdee7] px-3 text-sm font-semibold text-[#173b5b] hover:bg-[#edf6fa]">A<span className="text-lg">A</span></button>
        </div>
      </header>
      <main className="mx-auto max-w-[1320px] px-5 pb-16 pt-7 sm:px-8 lg:px-12">
        <Link href="/hospital" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#285d7c]"><ArrowLeft size={17} aria-hidden="true" /> Back to hospital</Link>
        <div className="mt-5">
          <div className="flex items-center gap-3"><span className="h-px w-8 bg-[#69aaca]" /><p className="font-mono text-xs tracking-wide text-[#326c8c]">APPOINTMENTS</p></div>
          <h1 className="mt-4 text-4xl font-light tracking-[-1.5px] text-[#123e64] sm:text-5xl">Book a visit</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[#496477]">Doctors, open times, and the confirmation come from the clinic record. Nothing is filled in locally.</p>
        </div>

        {user === undefined && <p className="mt-8 text-sm text-[#526d7f]">Checking your session…</p>}
        {user === null && (
          <div className="mt-8 max-w-xl rounded-xl border border-[#dbe8ef] bg-white p-6">
            <h2 className="text-xl font-semibold text-[#173b5b]">Sign in to book</h2>
            <p className="mt-2 text-sm leading-6 text-[#526d7f]">Appointments use your existing clinic account.</p>
            <Link href="/login?next=/hospital/appointments" className="mt-5 inline-flex min-h-12 items-center rounded-md bg-[#174b78] px-5 text-sm font-semibold text-white hover:bg-[#103b60]">Sign in</Link>
          </div>
        )}
        {user?.role === "doctor" && <p className="mt-8 max-w-xl rounded-lg border border-[#c9e1ec] bg-[#eaf5fa] px-4 py-4 text-sm leading-6 text-[#28516c]">Doctor accounts can view their own schedule from the doctor dashboard. Booking is available to patients, reception, and administrators.</p>}

        {user && user.role !== "doctor" && !confirmation && (
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.2fr_.8fr]">
            <section className="rounded-xl border border-[#dbe8ef] bg-white p-5 sm:p-7">
              <p className="font-mono text-xs tracking-wide text-[#4383a3]">01 / DOCTORS</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#173b5b]">Choose a doctor</h2>
              {loadingDoctors && <p className="mt-4 text-sm text-[#526d7f]">Loading doctors…</p>}
              {!loadingDoctors && doctors.length === 0 && <p className="mt-4 text-sm leading-6 text-[#526d7f]">No active doctors are available for your account.</p>}
              <div className="mt-4 space-y-3">
                {doctors.map((item) => (
                  <button key={item.id} type="button" onClick={() => { setDoctorId(item.id); setConfirmation(null); }} className={`w-full rounded-lg border p-4 text-left ${doctorId === item.id ? "border-[#174b78] bg-[#eaf5f8]" : "border-[#dce9ef] bg-white"}`}>
                    <span className="font-semibold text-[#173b5b]">{item.name}</span>
                    <span className="mt-1 block text-sm text-[#526d7f]">{item.department || "Department not recorded"}</span>
                  </button>
                ))}
              </div>
            </section>
            <section className="rounded-xl border border-[#dbe8ef] bg-white p-6">
              <p className="font-mono text-xs tracking-wide text-[#4383a3]">02 / TIME</p>
              <h2 className="mt-2 text-xl font-semibold text-[#173b5b]">Available slots</h2>
              <label htmlFor="visit-date" className="mt-5 block text-sm font-semibold text-[#244b65]">Date</label>
              <input id="visit-date" type="date" min={clinicCalendarDate(doctors.find((item) => item.id === doctorId)?.timezone)} value={date} onChange={(event) => setDate(event.target.value)} className="mt-2 min-h-12 w-full rounded-md border border-[#cddfe8] px-3 text-sm" />
              {loadingSlots && <p className="mt-4 text-sm text-[#526d7f]">Checking open times…</p>}
              {slots?.published && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {slots.slots.length === 0 && <p className="text-sm leading-6 text-[#526d7f]">No open published times remain on this date.</p>}
                  {slots.slots.map((slot) => (
                    <button key={slot.time} type="button" aria-pressed={time === slot.time} onClick={() => setTime(slot.time)} className="min-h-11 rounded-md border border-[#cddfe8] px-3 text-sm font-semibold text-[#245473] aria-pressed:bg-[#174b78] aria-pressed:text-white">{slot.time}</button>
                  ))}
                </div>
              )}
              {slots && !slots.published && doctorId && date && (
                <p className="mt-4 text-sm leading-6 text-[#526d7f]">This doctor has no published times for that date.</p>
              )}
              <label htmlFor="visit-reason" className="mt-4 block text-sm font-semibold text-[#244b65]">Reason for the visit</label>
              <textarea id="visit-reason" value={reason} onChange={(event) => setReason(event.target.value)} className="mt-2 min-h-24 w-full rounded-md border border-[#cddfe8] px-3 py-2 text-sm" />
              {error && <p role="alert" className="mt-3 text-sm text-[#9b2c2c]">{error}</p>}
              <button type="button" disabled={!canBook || booking} onClick={() => void book()} className="mt-5 min-h-12 w-full rounded-md bg-[#174b78] px-4 text-sm font-semibold text-white hover:bg-[#103b60] disabled:opacity-50">{booking ? "Booking…" : "Book appointment"}</button>
            </section>
          </div>
        )}

        {confirmation && doctor && (
          <section className="mt-8 max-w-2xl rounded-xl border border-[#dbe8ef] bg-white p-6 sm:p-7">
            <p className="font-mono text-xs tracking-wide text-[#4383a3]">CONFIRMATION</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#173b5b]">Appointment booked</h2>
            <dl className="mt-5 space-y-3 text-sm leading-6 text-[#36566b]">
              <div><dt className="font-semibold text-[#173b5b]">Reference</dt><dd>{confirmation.id}</dd></div>
              <div><dt className="font-semibold text-[#173b5b]">Doctor</dt><dd>{doctor.name} · {doctor.department}</dd></div>
              <div><dt className="font-semibold text-[#173b5b]">When</dt><dd>{confirmation.date} at {confirmation.time}</dd></div>
              <div><dt className="font-semibold text-[#173b5b]">Reason</dt><dd>{confirmation.reason}</dd></div>
              <div><dt className="font-semibold text-[#173b5b]">Status</dt><dd>{confirmation.status}</dd></div>
              <div><dt className="font-semibold text-[#173b5b]">Room</dt><dd>{place.room || "No verified room number is stored for this doctor."}</dd></div>
              <div><dt className="font-semibold text-[#173b5b]">Floor</dt><dd>{place.floor || "No verified floor is stored for this doctor."}</dd></div>
            </dl>
            <Link href={navigateHref} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-md bg-[#174b78] px-5 text-sm font-semibold text-white hover:bg-[#103b60]">Navigate to Doctor <ArrowRight size={16} aria-hidden="true" /></Link>
          </section>
        )}
      </main>
    </div>
  );
}
