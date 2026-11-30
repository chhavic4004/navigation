"use client";
import React, { useEffect, useState } from 'react';
export default function Conversation() {
  const [language, setLanguage] = useState('English');
  useEffect(() => {
    const change = (event: Event) => setLanguage((event as CustomEvent<string>).detail);
    window.addEventListener('michi-language', change);
    return () => window.removeEventListener('michi-language', change);
  }, []);
  const conversations: Record<string, {
    question: string;
    answer: string;
  }> = {
    English: {
      question: 'Where is the cardiology department?',
      answer: 'In this example, walk ahead to the lift, then go to the first floor. Cardiology is to your left.'
    },
    Hindi: {
      question: 'मुझे हृदय रोग विभाग जाना है।',
      answer: 'इस उदाहरण में, सामने लिफ्ट तक जाएँ और पहली मंज़िल पर पहुँचें। हृदय रोग विभाग आपकी बाईं ओर है।'
    },
    Hinglish: {
      question: 'Mujhe cardiologist ko dikhana hai.',
      answer: 'Is example mein, seedhe lift tak jaiye aur first floor par pahunchiye. Cardiology aapki left taraf hai.'
    }
  };
  const example = conversations[language] || conversations.English;
  return <>
    <section id="conversation" data-name="Sample voice conversation" className="bg-white"><div className="mx-auto max-w-[1320px] px-6 py-20 lg:px-12 lg:py-24"><div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20"><div><p className="font-mono text-xs uppercase tracking-[.08em] text-[#37799a]">03 / A simple conversation</p><h2 className="mt-6 max-w-md text-4xl font-light leading-tight tracking-tight text-[#123e64] [text-wrap:balance]">Just ask. We’ll help you find your way.</h2><p className="mt-5 max-w-md text-lg leading-relaxed text-[#496477]">See how a conversation might work. Use the language selector at the top to explore the example in English, Hindi, or Hinglish.</p><p className="mt-6 rounded-lg border border-[#cbdfe9] bg-[#f4f9fb] p-4 text-sm leading-6 text-[#365e75]">This is a scripted demonstration. Speech recognition, live navigation and real-time hospital information are not connected on this page.</p></div>
      <div className="rounded-xl bg-[#eaf3f7] p-4 sm:p-7"><div className="overflow-hidden rounded-xl border border-white bg-white shadow-[0_16px_45px_rgba(29,65,91,0.10)]"><div className="flex items-center justify-between gap-3 border-b border-[#e5edf1] px-5 py-4"><div><p className="text-xs font-medium uppercase tracking-wider text-[#587486]">Sample conversation</p><p className="mt-1 font-semibold text-[#173b5b]">MichiRaku assistant</p></div><span className="rounded-full bg-[#e6f3f8] px-3 py-2 text-xs font-medium text-[#275e7d]">{language}</span></div><div aria-live="polite" className="space-y-6 bg-[#f9fcfd] p-5 sm:p-7"><div className="ml-auto max-w-[85%]"><p className="mb-2 text-right text-xs font-semibold uppercase tracking-wider text-[#587486]">You might ask</p><p className="rounded-xl rounded-tr-sm bg-[#174b78] px-4 py-3 leading-6 text-white">“{example.question}”</p></div><div className="max-w-[90%]"><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#587486]">Sample response</p><p className="rounded-xl rounded-tl-sm border border-[#dfeaf0] bg-white px-4 py-3 leading-6 text-[#244b65]">{example.answer}</p></div><p className="border-t border-[#e2edf1] pt-4 text-xs leading-5 text-[#587486]">Example only · No microphone or live assistant is active</p></div></div></div>
    </div></div></section>
    <footer data-name="Footer" className="bg-[#143c59] text-white"><div className="mx-auto max-w-[1320px] px-6 py-14 lg:px-12"><div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]"><div id="about"><p className="text-2xl font-semibold tracking-tight">MichiRaku</p><p className="mt-3 text-[#d2e5ee]">Your Voice, Your Way.</p><p className="mt-5 max-w-md text-sm leading-6 text-[#c4dae5]">A frontend concept for more accessible journeys through unfamiliar indoor spaces.</p></div><div><p className="font-semibold">Explore</p><nav aria-label="Footer navigation" className="mt-4 flex flex-col items-start gap-3 text-sm text-[#d2e5ee]"><a className="py-1 hover:text-white" href="#how-it-works" data-tracking-id="link-f99cff49a719425f">How it works</a><a className="py-1 hover:text-white" href="#accessibility" data-tracking-id="link-9f2799043f8ef095">Accessibility</a><a className="py-1 hover:text-white" href="#conversation" data-tracking-id="link-d9e0bad88f43eb86">Sample conversation</a><a className="py-1 hover:text-white" href="/navigation" data-tracking-id="link-28715c648fb67f8f">Indoor navigation demo</a></nav></div><div id="contact"><p className="font-semibold">Contact</p><p className="mt-4 max-w-xs text-sm leading-6 text-[#d2e5ee]">Contact information will be available when the service launches.</p></div></div><div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6 text-xs text-[#c4dae5]"><span>© MichiRaku · Demonstration experience</span><a href="#top" className="py-2 hover:text-white" data-tracking-id="link-9160d92216b0e743">Back to top ↑</a></div></div></footer>
  </>;
}