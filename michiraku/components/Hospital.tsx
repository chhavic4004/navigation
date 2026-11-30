"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Stethoscope } from "lucide-react";

export default function Hospital() {
  const [largeText, setLargeText] = useState(false);
  return (
    <div className={largeText ? "michiraku-root michi-large-text bg-[#f7fafb] text-[#102c49] antialiased" : "michiraku-root bg-[#f7fafb] text-[#102c49] antialiased"}>
      <a href="#hospital-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">Skip to hospital</a>
      <header className="border-b border-[#e0eaf0] bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/" className="flex min-h-11 items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174b78] text-white"><Stethoscope size={20} aria-hidden="true" /></span>
            <span className="text-xl font-semibold tracking-tight">MichiRaku</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-[#526d7f] sm:inline">Your Voice, Your Way.</span>
            <button type="button" aria-label="Toggle large text" aria-pressed={largeText} onClick={() => setLargeText(!largeText)} className="min-h-11 rounded-md border border-[#cfdee7] px-3 text-sm font-semibold text-[#173b5b] hover:bg-[#edf6fa]">A<span className="text-lg">A</span></button>
          </div>
        </div>
      </header>
      <main id="hospital-main" className="mx-auto max-w-[1320px] px-5 pb-16 pt-7 sm:px-8 lg:px-12">
        <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#285d7c]"><ArrowLeft size={17} aria-hidden="true" /> Back to dashboard</Link>
        <div className="mt-5">
          <div className="flex items-center gap-3"><span className="h-px w-8 bg-[#69aaca]" /><p className="font-mono text-xs tracking-wide text-[#326c8c]">HOSPITAL</p></div>
          <h1 className="mt-4 text-4xl font-light tracking-[-1.5px] text-[#123e64] sm:text-5xl">How would you like to continue?</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[#496477]">Use indoor navigation, or book a visit with a doctor from the clinic record.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Link href="/navigation" className="rounded-xl border border-[#cbdfe9] bg-white p-6 hover:border-[#5b98b7] hover:bg-[#f8fcfd]">
            <div className="flex justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#e6f3f8] text-[#245e7e]"><MapPin size={22} aria-hidden="true" /></span>
              <ArrowRight size={19} className="text-[#286789]" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-2xl font-semibold text-[#173b5b]">Navigation</h2>
            <p className="mt-2 text-sm leading-6 text-[#526d7f]">Open indoor voice-guided navigation. Sample routes stay labelled as examples unless a verified hospital map is available.</p>
          </Link>
          <Link href="/hospital/appointments" className="rounded-xl border border-[#cbdfe9] bg-white p-6 hover:border-[#5b98b7] hover:bg-[#f8fcfd]">
            <div className="flex justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#e6f3f8] text-[#245e7e]"><CalendarDays size={22} aria-hidden="true" /></span>
              <ArrowRight size={19} className="text-[#286789]" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-2xl font-semibold text-[#173b5b]">Appointments</h2>
            <p className="mt-2 text-sm leading-6 text-[#526d7f]">Choose a doctor and an open time from the clinic system, then keep the confirmation.</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
