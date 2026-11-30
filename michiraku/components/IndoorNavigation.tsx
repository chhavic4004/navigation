"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getDemoVoiceResponse, readDemoSettings, type VoiceLanguage } from '../services/api';
import { speakText, stopSpeech } from '../services/voiceService';
const sampleNames = new Set(['Reception', 'Accessible washroom', 'Cardiology', 'Room 204']);
const unavailableCopy: Record<VoiceLanguage, string> = {
  English: 'No verified indoor route is stored for this appointment. This map is a sample and is not directions to your doctor.',
  Hindi: 'इस अपॉइंटमेंट के लिए कोई सत्यापित इनडोर रास्ता सहेजा नहीं है। यह नक्शा एक नमूना है और आपके डॉक्टर तक का रास्ता नहीं है।',
  Hinglish: 'Is appointment ke liye koi verified indoor route saved nahi hai. Yeh map sample hai aur doctor tak ka rasta nahi hai.'
};
export default function IndoorNavigation() {
  const params = useSearchParams();
  const requested = params.get('destination') || '';
  const verifiedAppointment = params.get('verified') === '1';
  const [floor, setFloor] = useState(0);
  const [destination, setDestination] = useState(requested || 'Reception');
  const [avoidStairs, setAvoidStairs] = useState(true);
  const [largeText, setLargeText] = useState(false);
  const [language, setLanguage] = useState<VoiceLanguage>('English');
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    const settings = readDemoSettings();
    if (settings) {
      setLargeText(settings.largeText);
      setLanguage(settings.language);
      if (settings.preferences.includes('Wheelchair user') || settings.preferences.includes('Mobility assistance')) setAvoidStairs(true);
    }
  }, []);
  useEffect(() => {
    if (requested) setDestination(requested);
    const storedFloor = params.get('floor');
    if (storedFloor === '0' || storedFloor === '1' || storedFloor === '2') setFloor(Number(storedFloor));
  }, [requested, params]);
  const sampleDestinations = [{
    name: 'Reception',
    floor: 0,
    steps: ['Begin at the entrance on the ground floor.', 'Continue straight to the central hallway.', 'Turn right, then follow the hall to reception.']
  }, {
    name: 'Accessible washroom',
    floor: 0,
    steps: ['Begin at the entrance on the ground floor.', 'Continue straight to the central hallway.', 'Turn left to reach the sample accessible washroom.']
  }, {
    name: 'Cardiology',
    floor: 1,
    steps: ['Begin at the entrance on the ground floor.', 'Continue straight to the lift and take it to the first floor.', 'Exit the lift and follow the hallway right to cardiology.']
  }, {
    name: 'Room 204',
    floor: 2,
    steps: ['Begin at the entrance on the ground floor.', 'Continue straight to the lift and take it to the second floor.', 'Exit the lift and follow the hallway right to Room 204.']
  }];
  const destinations = requested && !sampleNames.has(requested) ? [...sampleDestinations, { name: requested, floor: 0, steps: [] as string[] }] : sampleDestinations;
  const selected = destinations.find(item => item.name === destination) || destinations[0];
  const hideSampleRoute = (verifiedAppointment && destination === requested) || (!sampleNames.has(destination));
  const onRoute = !hideSampleRoute && (floor === 0 || floor === selected.floor);
  const useStairs = selected.floor > 0 && !avoidStairs;
  const routePath = floor === 0 ? selected.floor > 0 ? useStairs ? 'M300 390 L300 280 L200 280' : 'M300 390 L300 150' : destination === 'Reception' ? 'M300 390 L300 220 L385 220 L385 150 L485 150' : 'M300 390 L300 220 L155 220' : useStairs ? 'M200 280 L300 280 L300 150 L485 150' : 'M300 150 L485 150';
  const endX = floor === 0 && destination === 'Accessible washroom' ? 155 : floor === 0 && selected.floor > 0 ? useStairs ? 200 : 300 : 485;
  const endY = floor === 0 && destination === 'Accessible washroom' ? 220 : floor === 0 && useStairs ? 280 : 150;
  const displayedSteps = hideSampleRoute ? [] : useStairs ? [selected.steps[0], `Continue to the stairs and go to the ${selected.floor === 1 ? 'first' : 'second'} floor.`, `Leave the stairs and follow the central hallway to ${selected.name}.`] : selected.steps;
  const hearRoute = async () => {
    const text = hideSampleRoute ? unavailableCopy[language] : language === 'English' ? displayedSteps.join(' ') : await getDemoVoiceResponse(avoidStairs ? `accessible route ${destination}` : destination, language);
    const started = speakText(text, language, () => setSpeaking(true), () => setSpeaking(false), () => setSpeaking(false));
    if (!started) setSpeaking(false);
  };
  return <div data-name="Indoor navigation" className={largeText ? 'michiraku-root michi-large-text bg-[#f7fafb] text-[#102c49] antialiased' : 'michiraku-root bg-[#f7fafb] text-[#102c49] antialiased'}>
    <a href="#navigation-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4" data-tracking-id="link-c288fba377256cb3">Skip to navigation</a>
    <header data-name="Navigation header" className="border-b border-[#e0eaf0] bg-white"><div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12"><Link href="/" className="flex min-h-11 items-center gap-3" data-tracking-id="link-fb7d2f2444665239"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174b78] text-white" aria-hidden="true"><svg width="25" height="25" viewBox="0 0 24 24" fill="none"><path d="M12 21s6-5.1 6-11a6 6 0 1 0-12 0c0 5.9 6 11 6 11Z" stroke="currentColor" strokeWidth="1.8" /><path d="M9.2 10.1h.1m2.7-2.5v5m2.7-4v3" stroke="#a9def5" strokeWidth="1.8" strokeLinecap="round" /></svg></span><span className="text-xl font-semibold tracking-tight">MichiRaku</span></Link><div className="flex items-center gap-3"><span className="hidden text-sm text-[#526d7f] sm:inline">Your Voice, Your Way.</span><button type="button" aria-label="Toggle large text" aria-pressed={largeText} onClick={() => setLargeText(!largeText)} className="min-h-11 rounded-md border border-[#cfdee7] px-3 text-sm font-semibold text-[#173b5b] hover:bg-[#edf6fa]" data-tracking-id="btn-11dfb1cf6a9dd3f1">A<span className="text-lg">A</span></button></div></div></header>
    <main id="navigation-main" className="mx-auto max-w-[1320px] px-5 pb-16 pt-7 sm:px-8 lg:px-12"><Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#285d7c]" data-tracking-id="link-69e0a6b3d53da850">← Back to home</Link>
      <div className="mt-5"><div className="flex items-center gap-3"><span className="h-px w-8 bg-[#69aaca]" /><p className="font-mono text-xs tracking-wide text-[#326c8c]">A SIMPLER WAY THROUGH</p></div><h1 className="mt-4 text-4xl font-light tracking-[-1.5px] text-[#123e64] sm:text-5xl">Find your way indoors.</h1><p className="mt-3 max-w-2xl text-base leading-7 text-[#496477]">Explore a sample hospital and see how a journey could look, one step at a time.</p></div>
      <div data-name="Demo notice" className="mt-7 rounded-lg border border-[#c9e1ec] bg-[#eaf5fa] px-4 py-4 text-sm leading-6 text-[#28516c]"><strong>Example only.</strong> This is a fictional hospital. Routes and accessibility details are illustrative, not verified or suitable for real-world navigation. No live location is used.</div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <section data-name="Sample floor map" className="overflow-hidden rounded-xl border border-[#dbe8ef] bg-white shadow-[0_10px_32px_rgba(25,68,94,0.05)]"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5edf1] px-5 py-5 sm:px-7"><div><p className="font-mono text-xs tracking-wide text-[#4383a3]">01 / SAMPLE MAP</p><h2 className="mt-2 text-xl font-semibold text-[#173b5b]">A place to begin</h2></div><span className="rounded-full bg-[#eaf5f8] px-3 py-2 text-xs font-medium text-[#285e79]">Fictional hospital</span></div>
          <div className="p-4 sm:p-6"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold text-[#244b65]">Explore a floor</p><div role="group" aria-label="Choose a floor" className="flex gap-2">{[0, 1, 2].map(f => <button key={f} type="button" aria-pressed={floor === f} onClick={() => setFloor(f)} className="min-h-11 min-w-11 rounded-md border border-[#cddfe8] bg-white px-3 text-sm font-semibold text-[#245473] hover:bg-[#eaf5f8] aria-pressed:bg-[#174b78] aria-pressed:text-white" data-tracking-id={`btn-9e933f7b119a1772_${f}`}>{f === 0 ? 'G' : f}</button>)}</div></div>
            <div className="rounded-xl bg-[#eaf3f7] p-3 sm:p-6"><div className="overflow-hidden rounded-lg border border-white bg-[#f9fcfd]"><div className="flex items-center justify-between border-b border-[#e5edf1] px-4 py-3"><span className="text-sm font-semibold text-[#173b5b]">{floor === 0 ? 'Ground floor' : floor === 1 ? 'First floor' : 'Second floor'}</span><span className="text-xs text-[#526d7f]">Illustrative floor plan</span></div>
              <svg className="block w-full" viewBox="0 0 600 440" role="img" aria-label={`Illustrative hospital map, ${floor === 0 ? 'ground floor' : floor === 1 ? 'first floor' : 'second floor'}. Refer to the written route for the example directions.`}>
                <rect width="600" height="440" fill="#f5f9fa" /><g fill="#e3edf1" stroke="#cbdde5" strokeWidth="2"><rect x="30" y="28" width="170" height="110" rx="3" /><rect x="230" y="28" width="140" height="110" rx="3" /><rect x="400" y="28" width="170" height="110" rx="3" /><rect x="30" y="165" width="125" height="105" rx="3" /><rect x="445" y="165" width="125" height="105" rx="3" /><rect x="30" y="300" width="170" height="108" rx="3" /><rect x="400" y="300" width="170" height="108" rx="3" /></g>
                <g fill="#365d72" fontFamily="Inter, Arial, sans-serif" fontSize="15" textAnchor="middle"><text x="115" y="86">{floor === 0 ? 'Waiting area' : floor === 1 ? 'Consultations' : 'Waiting area'}</text><text x="300" y="86">Lift</text><text x="485" y="86">{floor === 0 ? 'Reception' : floor === 1 ? 'Cardiology' : 'Room 204'}</text><text x="92" y="220">{floor === 0 ? 'Washroom' : 'Facilities'}</text><text x="507" y="220">Hallway</text><text x="115" y="356">Stairs</text><text x="485" y="356">{floor === 0 ? 'Main hall' : 'Rooms'}</text></g>
                {onRoute && <g aria-hidden="true"><path d={routePath} fill="none" stroke="#bcddea" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" /><path d={routePath} fill="none" stroke="#1d6591" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 13" /><circle cx={floor === 0 || !useStairs ? 300 : 200} cy={floor === 0 ? 390 : useStairs ? 280 : 150} r="10" fill="#1d6591" stroke="white" strokeWidth="3" /><circle cx={endX} cy={endY} r="13" fill="#174b78" stroke="white" strokeWidth="4" /></g>}
                {floor === 0 && <text x="300" y="425" textAnchor="middle" fill="#365d72" fontFamily="Inter, Arial, sans-serif" fontSize="14">Sample entrance</text>}
              </svg></div><p aria-live="polite" className="mt-3 text-xs leading-5 text-[#526d7f]">{hideSampleRoute ? `Appointment destination selected: ${selected.name}. This sample map is not a verified route.` : onRoute ? `Example route to ${selected.name} · ${floor === 0 && selected.floor > 0 ? useStairs ? 'to the stairs' : 'to the lift' : 'destination floor'}` : 'This floor is not part of the selected example route.'} · Not live positioning</p></div></div>
        </section>
        <section data-name="Example directions" className="rounded-xl border border-[#dbe8ef] bg-white p-6 sm:p-7"><p className="font-mono text-xs tracking-wide text-[#4383a3]">02 / YOUR ROUTE</p><h2 className="mt-2 text-xl font-semibold text-[#173b5b]">Plan an example journey</h2><p className="mt-3 text-sm leading-6 text-[#526d7f]">Choose a destination to see sample directions from the entrance.</p><label htmlFor="destination" className="mt-6 block text-sm font-semibold text-[#244b65]">Where would you like to go?</label><select id="destination" value={destination} onChange={event => {
            setDestination(event.target.value);
            setFloor(0);
          }} className="mt-2 min-h-12 w-full rounded-md border border-[#cddfe8] bg-white px-3 text-sm text-[#173b5b]">{destinations.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}</select><label className="mt-5 flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-[#d9e8ee] bg-[#f7fbfc] px-3 py-3 text-sm leading-6 text-[#244b65]"><input type="checkbox" checked={avoidStairs} onChange={event => setAvoidStairs(event.target.checked)} className="mt-1 h-4 w-4 accent-[#174b78]" /><span><strong>Avoid stairs</strong><span className="block text-xs leading-5 text-[#526d7f]">Use the sample lift for routes between floors.</span></span></label><label htmlFor="route-language" className="mt-4 block text-sm font-semibold text-[#244b65]">Voice language</label><select id="route-language" value={language} onChange={event => setLanguage(event.target.value as VoiceLanguage)} className="mt-2 min-h-12 w-full rounded-md border border-[#cddfe8] bg-white px-3 text-sm text-[#173b5b]"><option>English</option><option>Hindi</option><option>Hinglish</option></select><button type="button" onClick={() => { if (speaking) { stopSpeech(); setSpeaking(false); } else void hearRoute(); }} className="mt-3 min-h-11 w-full rounded-md border border-[#cddfe8] text-sm font-semibold text-[#245473] hover:bg-[#f4f9fb]">{speaking ? 'Stop voice' : 'Hear these directions'}</button><div data-name="Route summary" className="mt-6 rounded-lg bg-[#f0f7fa] px-4 py-4"><p className="text-xs font-semibold uppercase tracking-wide text-[#526d7f]">{hideSampleRoute ? 'Appointment destination' : 'Example route'}</p><p className="mt-2 font-semibold text-[#173b5b]">{hideSampleRoute ? selected.name : `Entrance → ${selected.name}`}</p><p className="mt-1 text-sm text-[#526d7f]">{hideSampleRoute ? unavailableCopy.English : selected.floor === 0 ? 'Ground floor' : selected.floor === 1 ? useStairs ? 'First floor · via stairs' : 'First floor · via lift' : useStairs ? 'Second floor · via stairs' : 'Second floor · via lift'}</p></div><h3 className="mt-7 text-base font-semibold text-[#173b5b]">Step-by-step directions</h3>{displayedSteps.length === 0 ? <p className="mt-4 text-sm leading-6 text-[#36566b]">{unavailableCopy[language]}</p> : <ol aria-live="polite" className="mt-4 space-y-4">{displayedSteps.map((step, index) => <li key={step} className="flex gap-3 text-sm leading-6 text-[#36566b]"><span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e4f2f8] text-xs font-semibold text-[#245e7e]">{index + 1}</span><span>{step}</span></li>)}</ol>}<p className="mt-6 border-t border-[#e5edf1] pt-4 text-xs leading-5 text-[#526d7f]">Sample directions only. Switch floors to follow the illustrated route.</p></section>
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#dbe8ef] pt-6"><p className="max-w-2xl text-sm leading-6 text-[#526d7f]">Want to explore another way? The voice assistant offers separate sample conversations.</p><Link href="/voice" className="inline-flex min-h-11 items-center font-semibold text-[#245e7e] hover:text-[#123e64]" data-tracking-id="link-3dc278e67079f435">Try the voice assistant →</Link></div>
      <Link href="/hospital" className="inline-flex min-h-11 items-center font-semibold text-[#245e7e] hover:text-[#123e64]" data-tracking-id="link-27c795fc58bdee4b">Visit the hospital demo →</Link>
      <Link href="/dashboard" className="ml-5 inline-flex min-h-11 items-center text-sm font-semibold text-[#285d7c] hover:text-[#123e64]" data-tracking-id="link-5baaccaab5dcdc77">Demo dashboard →</Link>
    </main></div>;
}