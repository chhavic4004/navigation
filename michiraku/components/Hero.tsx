"use client";
import React, { useState } from 'react';
export default function Hero() {
  const [largeText, setLargeText] = useState(false);
  const [language, setLanguage] = useState('English');
  const changeTextSize = () => {
    const next = !largeText;
    setLargeText(next);
    window.dispatchEvent(new CustomEvent('michi-text-size', {
      detail: next
    }));
  };
  const changeLanguage = (value: string) => {
    setLanguage(value);
    window.dispatchEvent(new CustomEvent('michi-language', {
      detail: value
    }));
  };
  return <>
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4" data-tracking-id="link-c512faff1c71394c">Skip to content</a>
    <header data-name="Main navigation" className="border-b border-[#e5edf2] bg-white">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-6 py-4 lg:px-12">
        <a href="#top" aria-label="MichiRaku home" className="flex min-h-11 items-center gap-3 rounded-sm" data-tracking-id="link-348876d0dbf025b8">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174b78] text-white"><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none"><path d="M12 21s6-5.1 6-11a6 6 0 1 0-12 0c0 5.9 6 11 6 11Z" stroke="currentColor" strokeWidth="1.8" /><path d="M9.2 10.1h.1m2.7-2.5v5m2.7-4v3" stroke="#a9def5" strokeWidth="1.8" strokeLinecap="round" /></svg></span>
          <span className="text-[21px] font-semibold tracking-[-0.9px] text-[#102c49]">MichiRaku</span>
        </a>
        <nav aria-label="Main navigation" className="hidden items-center gap-9 text-sm font-medium text-[#28445e] md:flex"><a className="border-b border-[#174b78] py-2" href="#top" data-tracking-id="link-b47ef52f1e99e2c6">Home</a><a className="py-2 hover:text-[#176088]" href="#how-it-works" data-tracking-id="link-91b260b3bd79fbd7">How it works</a><a className="py-2 hover:text-[#176088]" href="#accessibility" data-tracking-id="link-9df63229af56acc3">Accessibility</a></nav>
        <div className="flex items-center gap-2"><label htmlFor="language" className="sr-only">Choose demo language</label><select id="language" value={language} onChange={e => changeLanguage(e.target.value)} className="min-h-11 max-w-[110px] rounded-md border border-[#cfdee7] bg-white px-2 text-sm font-medium text-[#173b5b]" aria-label="Choose demo language"><option>English</option><option>Hindi</option><option>Hinglish</option></select><button type="button" aria-pressed={largeText} onClick={changeTextSize} className="min-h-11 rounded-md border border-[#cfdee7] px-3 text-sm font-semibold text-[#173b5b] hover:bg-[#edf6fa]" aria-label="Toggle large text" data-tracking-id="btn-8864a2bf9bf1687a">A<span className="text-lg">A</span></button></div>
      </div>
    </header>
    <div className="mx-auto max-w-[1320px] px-6 pt-4 lg:px-12"><a href="/dashboard" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#245e7e] hover:text-[#123e64]" data-tracking-id="link-bbd8a31488077b35">Explore the demo dashboard <span aria-hidden="true">→</span></a></div>
    <main id="main"><section id="top" data-name="Navigation hero" className="mx-auto max-w-[1320px] px-6 pb-14 pt-10 md:pb-20 md:pt-14 lg:px-12 lg:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div data-name="Indoor map preview" className="order-2 relative overflow-hidden rounded-xl bg-[#eaf3f7] p-4 sm:p-7 lg:order-1 lg:p-8">
          <div aria-hidden="true" className="absolute inset-0 opacity-40 [background-image:radial-gradient(#b2cbd8_1px,transparent_1px)] [background-size:18px_18px]" />
          <div className="relative overflow-hidden rounded-xl border border-white bg-[#f9fcfd] shadow-[0_16px_45px_rgba(29,65,91,0.10)]">
            <div className="flex items-center justify-between border-b border-[#e5edf1] px-5 py-4 sm:px-6"><div><p className="text-xs font-medium uppercase tracking-[0.12em] text-[#587486]">Indoor navigation · Example</p><p className="mt-1 text-sm font-semibold text-[#173b5b]">A sample journey</p></div><span className="rounded-full bg-[#e6f3f8] px-3 py-2 text-xs font-medium text-[#275e7d]">Ground floor</span></div>
            <div className="relative aspect-[1.12/1] overflow-hidden bg-[#f5f9fa]">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 560 500" role="img" aria-label="Illustrative map of a sample hospital showing a route from the entrance toward a lift. This is not a real location."><rect width="560" height="500" fill="#f5f9fa" /><path d="M35 35H205V145H35zM230 35H360V145H230zM385 35H525V145H385zM35 175H150V300H35zM35 330H150V465H35zM180 330H300V465H180zM330 330H525V465H330zM410 175H525V285H410z" fill="#e3edf1" stroke="#d3e1e7" strokeWidth="2" /><path d="M242 448V265Q242 239 268 239H345Q368 239 368 216V111" fill="none" stroke="#bcddea" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" /><path d="M242 448V265Q242 239 268 239H345Q368 239 368 216V111" fill="none" stroke="#2877a5" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 15" /><circle cx="242" cy="426" r="24" fill="#c8e6f2" /><circle cx="242" cy="426" r="12" fill="#1d6591" stroke="white" strokeWidth="4" /><circle cx="368" cy="111" r="24" fill="#c8e6f2" /><path d="M368 91c-8 0-14 6-14 14 0 10 14 21 14 21s14-11 14-21c0-8-6-14-14-14Z" fill="#164d76" /><circle cx="368" cy="105" r="4" fill="white" /><g fill="#496979" fontFamily="Inter, Arial, sans-serif" fontSize="13" fontWeight="500"><text x="68" y="91">Waiting area</text><text x="254" y="91">Lift</text><text x="425" y="91">Help desk</text><text x="60" y="239">Facilities</text><text x="435" y="235">Reception</text><text x="67" y="401">Café</text><text x="379" y="402">Main hall</text></g></svg>
              <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-lg bg-white p-3 shadow-[0_8px_24px_rgba(24,60,85,0.12)] sm:bottom-6 sm:left-6 sm:right-auto sm:w-[275px]"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e3f2f8] text-xl text-[#1e648c]" aria-hidden="true">↑</span><div><p className="text-sm font-semibold text-[#153854]">Head straight ahead</p><p className="mt-0.5 text-xs text-[#526d7f]">Example route guidance</p></div></div>
            </div>
          </div><div className="relative flex items-center justify-between gap-4 px-1 pt-5 text-xs text-[#496a7e]"><span>Illustrative map, not live positioning</span><span>Voice-guided</span></div>
        </div>
        <div data-name="Hero content" className="order-1 max-w-[540px] lg:order-2 lg:py-4"><div className="mb-6 flex items-center gap-3 text-[#286789]"><span className="h-px w-8 bg-[#69aaca]" /><span className="font-mono text-xs">Your Voice, Your Way.</span></div><h1 className="text-[42px] font-light leading-[1.08] tracking-[-1.8px] text-[#123e64] [text-wrap:balance] sm:text-[54px] lg:text-[60px] xl:text-[66px]">Navigate the world around you, <span className="text-[#32799e]">with just your voice.</span></h1><p className="mt-6 max-w-[470px] text-lg leading-relaxed text-[#496477]">Find your way indoors with clear guidance, in the language that feels like home. Designed for more independent journeys, for everyone.</p><div className="mt-8 flex max-w-[330px] flex-col gap-3"><a href="/voice" className="flex min-h-[56px] items-center justify-between rounded-sm bg-[#174b78] px-5 text-[15px] font-semibold text-white hover:bg-[#103b60]" data-tracking-id="link-228e4ccd9ccac216">Start Exploring <span aria-hidden="true" className="text-xl">↗</span></a><a href="#how-it-works" className="flex min-h-[56px] items-center justify-between rounded-sm border border-[#bfd2dd] bg-white px-5 text-[15px] font-medium text-[#174b78] hover:bg-[#f4f9fb]" data-tracking-id="link-41ed4a3f4d20c00f">How It Works <span aria-hidden="true" className="text-xl">→</span></a></div><div className="mt-8 border-t border-[#e1ebf0] pt-5 text-sm leading-6 text-[#526d7f]">Designed for different abilities, ages, and journeys.</div></div>
      </div>
    </section></main>
  </>;
}