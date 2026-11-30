"use client";
import { ArrowLeft, ArrowRight, Mic, MapPin, AudioLines, Building2, GraduationCap, TrainFront, Plane, Landmark, ShoppingBag, Bookmark } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
;
import { readDemoSettings, saveDemoSettings, type VoiceLanguage } from '../services/api';
export default function Dashboard() {
  const [saved, setSaved] = useState<string[]>([]);
  const [largeText, setLargeText] = useState(false);
  const [language, setLanguage] = useState('English');
  const [preferences, setPreferences] = useState<string[]>([]);
  const [displayName, setDisplayName] = useState('');
  useEffect(() => {
    const settings = readDemoSettings();
    if (settings) {
      setDisplayName(settings.name);
      setLanguage(settings.language);
      setPreferences(settings.preferences);
      setLargeText(settings.largeText);
    }
  }, []);
  const updateSettings = (name: string, nextLanguage: string, nextPreferences: string[], nextLargeText: boolean) => saveDemoSettings({
    name,
    language: nextLanguage as VoiceLanguage,
    preferences: nextPreferences,
    largeText: nextLargeText
  });
  const changePreference = (name: string) => {
    const next = preferences.includes(name) ? preferences.filter(value => value !== name) : [...preferences, name];
    setPreferences(next);
    updateSettings(displayName, language, next, largeText);
  };
  const samplePlaces = [{
    name: 'Reception',
    detail: 'Ground floor'
  }, {
    name: 'Cardiology',
    detail: 'First floor'
  }, {
    name: 'Room 204',
    detail: 'Second floor'
  }];
  const toggleSaved = (name: string) => setSaved(previous => previous.includes(name) ? previous.filter(item => item !== name) : [...previous, name]);
  return <div data-name="Dashboard" className={largeText ? 'michiraku-root michi-large-text bg-[#f7fafb] text-[#102c49] antialiased' : 'michiraku-root bg-[#f7fafb] text-[#102c49] antialiased'}>
    <a href="#dashboard-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4" data-tracking-id="link-d6e474386c1379cb">Skip to dashboard</a>
    <header data-name="Dashboard navigation" className="border-b border-[#e0eaf0] bg-white"><div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12"><Link href="/" className="flex min-h-11 items-center gap-3" aria-label="MichiRaku home" data-tracking-id="link-65aea58145058c20"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174b78] text-white"><AudioLines size={21} aria-hidden="true" /></span><span className="text-xl font-semibold tracking-tight">MichiRaku</span></Link><span className="hidden text-sm text-[#526d7f] sm:inline">Your Voice, Your Way.</span></div></header>
    <main id="dashboard-main" className="mx-auto max-w-[1320px] px-5 pb-16 pt-7 sm:px-8 lg:px-12">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#285d7c] hover:text-[#123e64]" data-tracking-id="link-47e2b24117ea83f9"><ArrowLeft size={17} aria-hidden="true" /> Back to home</Link>
      <Link href="/setup" className="ml-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#285d7c] hover:underline" data-tracking-id="link-92868fba1714c233">Practice sign-in &amp; setup →</Link>
      <div data-name="Dashboard welcome" className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><div className="flex items-center gap-3"><span className="h-px w-8 bg-[#69aaca]" /><p className="font-mono text-xs tracking-wide text-[#326c8c]">YOUR VOICE, YOUR WAY</p></div><h1 className="mt-4 text-4xl font-light tracking-[-1.5px] text-[#123e64] sm:text-5xl">{displayName ? `Welcome, ${displayName}.` : 'Welcome to MichiRaku.'}</h1><p className="mt-3 max-w-2xl text-base leading-7 text-[#496477]">Where would you like to go today? Explore at your own pace.</p></div><span className="rounded-full border border-[#c8dfe9] bg-white px-4 py-2 text-xs font-semibold text-[#285e79]">Demo dashboard · No sign-in</span></div>
      <div data-name="Demo notice" className="mt-7 rounded-lg border border-[#c9e1ec] bg-[#eaf5fa] px-4 py-4 text-sm leading-6 text-[#28516c]"><strong>Example experience.</strong> Places and directions are fictional. There is no live location or real-world navigation.</div>
      <section data-name="Voice shortcut" className="mt-7 flex flex-col gap-6 rounded-xl bg-[#e9f4f8] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"><div><p className="font-mono text-xs tracking-wide text-[#326c8c]">START WITH YOUR VOICE</p><h2 className="mt-2 text-2xl font-medium tracking-tight text-[#123e64]">A little help, whenever you need it.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#496477]">Ask a question or type a message in the sample voice assistant.</p><Link href="/voice" className="mt-5 inline-flex min-h-12 items-center gap-3 rounded-md bg-[#174b78] px-5 text-sm font-semibold text-white hover:bg-[#103b60]" data-tracking-id="link-a55969513d80d537"><Mic size={19} aria-hidden="true" /> Talk to MichiRaku <ArrowRight size={17} aria-hidden="true" /></Link></div><div aria-hidden="true" className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-full border-[14px] border-[#d4eaf3] bg-[#174b78] text-white sm:flex"><Mic size={36} strokeWidth={1.6} /></div></section>
      <div data-name="Quick links" className="mt-5 flex flex-wrap gap-3"><Link href="/hospital" className="inline-flex min-h-12 items-center gap-2 rounded-md border border-[#cddfe8] bg-white px-4 text-sm font-semibold text-[#245473] hover:bg-[#f1f8fb]" data-tracking-id="link-563f220708377591">Explore the sample hospital <ArrowRight size={16} aria-hidden="true" /></Link><Link href="/navigation" className="inline-flex min-h-12 items-center gap-2 rounded-md border border-[#cddfe8] bg-white px-4 text-sm font-semibold text-[#245473] hover:bg-[#f1f8fb]" data-tracking-id="link-ce27812f3c6836a0"><MapPin size={17} aria-hidden="true" /> Open the sample map</Link></div>
      <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1.45fr_0.85fr]">
        <section data-name="Building choices"><p className="font-mono text-xs tracking-wide text-[#326c8c]">01 / EXPLORE A PLACE</p><h2 className="mt-2 text-2xl font-semibold text-[#173b5b]">Where would you like to go?</h2><p className="mt-2 text-sm leading-6 text-[#526d7f]">Start with our fictional hospital. More places are coming later.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><Link href="/hospital" data-name="Hospital demo" className="rounded-xl border border-[#cbdfe9] bg-white p-5 hover:border-[#5b98b7] hover:bg-[#f8fcfd]" data-tracking-id="link-56c8d4a5dde0ce44"><div className="flex justify-between gap-2"><span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#e6f3f8] text-[#245e7e]"><Building2 size={22} aria-hidden="true" /></span><ArrowRight size={19} className="text-[#286789]" aria-hidden="true" /></div><h3 className="mt-5 font-semibold text-[#173b5b]">Hospital</h3><p className="mt-1 text-sm leading-6 text-[#526d7f]">Explore the sample hospital</p><p className="mt-3 text-xs font-semibold text-[#286789]">DEMO AVAILABLE</p></Link>
          <div data-name="College coming later" className="rounded-xl border border-[#e0eaf0] bg-white p-5"><GraduationCap size={25} className="text-[#7195a8]" aria-hidden="true" /><h3 className="mt-5 font-semibold text-[#173b5b]">College</h3><p className="mt-1 text-sm text-[#526d7f]">Coming later</p></div>
          <div data-name="Railway station coming later" className="rounded-xl border border-[#e0eaf0] bg-white p-5"><TrainFront size={25} className="text-[#7195a8]" aria-hidden="true" /><h3 className="mt-5 font-semibold text-[#173b5b]">Railway station</h3><p className="mt-1 text-sm text-[#526d7f]">Coming later</p></div>
          <div data-name="Airport coming later" className="rounded-xl border border-[#e0eaf0] bg-white p-5"><Plane size={25} className="text-[#7195a8]" aria-hidden="true" /><h3 className="mt-5 font-semibold text-[#173b5b]">Airport</h3><p className="mt-1 text-sm text-[#526d7f]">Coming later</p></div>
          <div data-name="Government office coming later" className="rounded-xl border border-[#e0eaf0] bg-white p-5"><Landmark size={25} className="text-[#7195a8]" aria-hidden="true" /><h3 className="mt-5 font-semibold text-[#173b5b]">Government office</h3><p className="mt-1 text-sm text-[#526d7f]">Coming later</p></div>
          <div data-name="Shopping mall coming later" className="rounded-xl border border-[#e0eaf0] bg-white p-5"><ShoppingBag size={25} className="text-[#7195a8]" aria-hidden="true" /><h3 className="mt-5 font-semibold text-[#173b5b]">Shopping mall</h3><p className="mt-1 text-sm text-[#526d7f]">Coming later</p></div></div>
        </section>
        <aside data-name="Example places" className="space-y-5"><section className="rounded-xl border border-[#dbe8ef] bg-white p-5 sm:p-6"><p className="font-mono text-xs tracking-wide text-[#326c8c]">02 / EXAMPLE DESTINATIONS</p><h2 className="mt-2 text-xl font-semibold text-[#173b5b]">Places to try</h2><p className="mt-2 text-sm leading-6 text-[#526d7f]">Sample places, not your actual recent history.</p><ul className="mt-4 divide-y divide-[#e6eef2]">{samplePlaces.map(place => <li key={place.name} className="flex items-center justify-between gap-3 py-3"><div><p className="font-semibold text-[#173b5b]">{place.name}</p><p className="text-sm text-[#526d7f]">Sample hospital · {place.detail}</p></div><button type="button" data-tracking-id={`btn-aacd245e55e2c568_${place.name}`} onClick={() => toggleSaved(place.name)} aria-pressed={saved.includes(place.name)} aria-label={`${saved.includes(place.name) ? 'Remove' : 'Save'} ${place.name} ${saved.includes(place.name) ? 'from' : 'to'} sample saved places`} className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#d8e6ed] text-[#245e7e] hover:bg-[#eaf5f8] aria-pressed:bg-[#eaf5f8]"><Bookmark size={19} fill={saved.includes(place.name) ? 'currentColor' : 'none'} aria-hidden="true" /></button></li>)}</ul><Link href="/navigation" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#245e7e] hover:text-[#123e64]" data-tracking-id="link-74f607928d2b16fa">Open sample map <ArrowRight size={16} aria-hidden="true" /></Link><p className="text-xs leading-5 text-[#526d7f]">Choose a destination on the map; it will not be selected automatically.</p></section>
        <section data-name="Saved example places" className="rounded-xl border border-[#dbe8ef] bg-white p-5 sm:p-6"><p className="font-mono text-xs tracking-wide text-[#326c8c]">03 / SAVED EXAMPLES</p><h2 className="mt-2 text-xl font-semibold text-[#173b5b]">Saved places</h2>{saved.length === 0 ? <p className="mt-3 text-sm leading-6 text-[#526d7f]">No saved examples yet. Use the bookmark beside a sample place to save it here.</p> : <ul className="mt-3 divide-y divide-[#e6eef2]">{saved.map(name => <li key={name} className="flex items-center justify-between gap-2 py-3"><span className="text-sm font-semibold text-[#173b5b]">{name}</span><button type="button" data-tracking-id={`btn-7aed35a858a2685f_${name}`} onClick={() => toggleSaved(name)} aria-label={`Remove ${name} from saved examples`} className="min-h-11 px-2 text-sm font-semibold text-[#245e7e] hover:underline">Remove</button></li>)}</ul>}<p className="mt-3 text-xs leading-5 text-[#526d7f]">Examples reset when you leave or reload this dashboard.</p></section></aside>
      </div>
      <section data-name="Dashboard preferences" className="mt-10 rounded-xl border border-[#dbe8ef] bg-white p-5 sm:p-7"><p className="font-mono text-xs tracking-wide text-[#326c8c]">04 / YOUR COMFORT</p><h2 className="mt-2 text-2xl font-semibold text-[#173b5b]">Make this screen your own</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-[#526d7f]">These example choices last for this browser session. Language is used by the voice assistant; mobility preferences suggest avoiding stairs on the sample map. The dashboard itself is not translated, and sample routes are not verified.</p><div className="mt-5 grid gap-6 md:grid-cols-2"><div><label htmlFor="dashboard-language" className="block text-sm font-semibold text-[#244b65]">Example language preference</label><select id="dashboard-language" value={language} onChange={event => {
              setLanguage(event.target.value);
              updateSettings(displayName, event.target.value, preferences, largeText);
            }} className="mt-2 min-h-12 w-full rounded-md border border-[#cddfe8] bg-white px-3 text-sm text-[#173b5b]"><option>English</option><option>Hindi</option><option>Hinglish</option></select><button type="button" onClick={() => {
              const next = !largeText;
              setLargeText(next);
              updateSettings(displayName, language, preferences, next);
            }} aria-pressed={largeText} className="mt-4 min-h-12 rounded-md border border-[#cddfe8] px-4 text-sm font-semibold text-[#245473] hover:bg-[#f1f8fb] aria-pressed:bg-[#eaf5f8]" data-tracking-id="btn-b78a44abc4d28e0d">{largeText ? 'Use regular text' : 'Use larger text'}</button></div><fieldset><legend className="text-sm font-semibold text-[#244b65]">Example accessibility preferences</legend><p className="mt-1 text-xs leading-5 text-[#526d7f]">Select any that apply for this demo.</p><div className="mt-2 grid gap-1 sm:grid-cols-2"><label className="flex min-h-11 items-center gap-2 text-sm text-[#36566b]"><input type="checkbox" checked={preferences.includes('Visually impaired')} onChange={() => changePreference('Visually impaired')} className="h-4 w-4 accent-[#174b78]" /> Visually impaired</label><label className="flex min-h-11 items-center gap-2 text-sm text-[#36566b]"><input type="checkbox" checked={preferences.includes('Wheelchair user')} onChange={() => changePreference('Wheelchair user')} className="h-4 w-4 accent-[#174b78]" /> Wheelchair user</label><label className="flex min-h-11 items-center gap-2 text-sm text-[#36566b]"><input type="checkbox" checked={preferences.includes('Mobility assistance')} onChange={() => changePreference('Mobility assistance')} className="h-4 w-4 accent-[#174b78]" /> Mobility assistance</label><label className="flex min-h-11 items-center gap-2 text-sm text-[#36566b]"><input type="checkbox" checked={preferences.includes('Elderly visitor')} onChange={() => changePreference('Elderly visitor')} className="h-4 w-4 accent-[#174b78]" /> Elderly visitor</label><label className="flex min-h-11 items-center gap-2 text-sm text-[#36566b]"><input type="checkbox" checked={preferences.includes('General navigation')} onChange={() => changePreference('General navigation')} className="h-4 w-4 accent-[#174b78]" /> General navigation</label></div></fieldset></div></section>
    </main>
  </div>;
}