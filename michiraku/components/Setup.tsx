"use client";
import { ArrowLeft, ArrowRight, AudioLines, Check, Info } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
;
import { readDemoSettings, saveDemoSettings, type VoiceLanguage } from '../services/api';
import { firebaseAuthService } from '@/services/auth/firebaseAuthService';
export default function Setup() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState<VoiceLanguage>('English');
  const [preferences, setPreferences] = useState<string[]>([]);
  const [largeText, setLargeText] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const settings = readDemoSettings();
    if (settings) {
      setName(settings.name);
      setLanguage(settings.language);
      setPreferences(settings.preferences);
      setLargeText(settings.largeText);
    }
  }, []);
  const options = ['Visually impaired', 'Wheelchair user', 'Mobility assistance', 'Elderly visitor', 'General navigation'];
  const toggle = (value: string) => setPreferences(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value]);
  const authenticate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = mode === 'sign-up'
        ? await firebaseAuthService.registerPatient(name, email, password)
        : await firebaseAuthService.login(email, password);
      setName(user.name);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to authenticate. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const finish = (skipPreferences = false) => {
    const saved = saveDemoSettings({
      name: name.trim(),
      language: skipPreferences ? 'English' : language,
      preferences: skipPreferences ? [] : preferences,
      largeText
    });
    if (!saved) {
      setNotice('Your browser could not save these demo choices for this session. You can still open the dashboard without saving.');
      return;
    }
    router.push('/dashboard');
  };
  return <div data-name="Practice setup" className={largeText ? 'michiraku-root michi-large-text bg-[#f7fafb] text-[#102c49] antialiased' : 'michiraku-root bg-[#f7fafb] text-[#102c49] antialiased'}>
    <a href="#setup-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4" data-tracking-id="link-ffcc159130d67611">Skip to setup</a>
    <header data-name="Setup navigation" className="border-b border-[#e0eaf0] bg-white"><div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12"><Link href="/" className="flex min-h-11 items-center gap-3" data-tracking-id="link-ee99b8cd089c3e2c"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174b78] text-white"><AudioLines size={21} aria-hidden="true" /></span><span className="text-xl font-semibold tracking-tight">MichiRaku</span></Link><button type="button" aria-pressed={largeText} onClick={() => setLargeText(!largeText)} className="min-h-11 rounded-md border border-[#cfdee7] px-3 text-sm font-semibold text-[#173b5b] hover:bg-[#edf6fa]" data-tracking-id="btn-ba62cd39201561f2">{largeText ? 'Regular text' : 'Larger text'}</button></div></header>
    <main id="setup-main" className="mx-auto max-w-[1180px] px-5 pb-20 pt-8 sm:px-8 lg:px-12"><Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#285d7c]" data-tracking-id="link-d416078c005ea1be"><ArrowLeft size={17} aria-hidden="true" /> Back to home</Link>
      <div className="mt-5 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16"><div data-name="Setup introduction"><p className="font-mono text-xs tracking-wide text-[#326c8c]">YOUR VOICE, YOUR WAY</p><h1 className="mt-4 max-w-md text-4xl font-light leading-tight tracking-[-1.5px] text-[#123e64] sm:text-5xl">A little more comfort for your journey.</h1><p className="mt-5 max-w-md text-base leading-7 text-[#496477]">Sign in or create a Firebase account to continue to MichiRaku. You can choose your language and accessibility preferences next.</p><div className="mt-8 rounded-lg border border-[#c9e1ec] bg-[#eaf5fa] p-4 text-sm leading-6 text-[#28516c]"><p className="flex items-center gap-2 font-semibold"><Info size={18} aria-hidden="true" /> Firebase account</p><p className="mt-2">Your email and password are handled by Firebase Authentication. Demo language and accessibility choices are saved in this browser session.</p></div><ol className="mt-8 space-y-4 text-sm text-[#526d7f]" aria-label="Setup steps"><li className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#174b78] text-white">1</span> Sign in or create an account</li><li className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#a9cbdc] text-[#245e7e]">2</span> Language and accessibility</li></ol></div>
      <section data-name="Setup steps" className="rounded-xl border border-[#dbe8ef] bg-white p-6 shadow-[0_10px_32px_rgba(25,68,94,0.05)] sm:p-8"><p className="font-mono text-xs tracking-wide text-[#326c8c]">STEP {step} OF 2 · {step === 1 ? 'FIREBASE ACCOUNT' : 'DEMO SETUP'}</p>{step === 1 ? <><h2 className="mt-3 text-2xl font-semibold text-[#173b5b]">{mode === 'sign-in' ? 'Sign in to MichiRaku' : 'Create your MichiRaku account'}</h2><p className="mt-2 text-sm leading-6 text-[#526d7f]">Your account is securely verified with Firebase Authentication.</p><form onSubmit={authenticate}><fieldset className="mt-6"><legend className="sr-only">Choose sign-in or account creation</legend><div className="grid gap-3 sm:grid-cols-2"><label className="flex min-h-14 cursor-pointer items-center gap-2 rounded-md border border-[#cddfe8] px-4 text-sm font-semibold text-[#245473] has-[:checked]:border-[#174b78] has-[:checked]:bg-[#eaf5f8]"><input type="radio" name="firebase-auth-mode" checked={mode === 'sign-in'} onChange={() => { setMode('sign-in'); setError(''); }} className="accent-[#174b78]" /> Sign in</label><label className="flex min-h-14 cursor-pointer items-center gap-2 rounded-md border border-[#cddfe8] px-4 text-sm font-semibold text-[#245473] has-[:checked]:border-[#174b78] has-[:checked]:bg-[#eaf5f8]"><input type="radio" name="firebase-auth-mode" checked={mode === 'sign-up'} onChange={() => { setMode('sign-up'); setError(''); }} className="accent-[#174b78]" /> Create account</label></div></fieldset>{mode === 'sign-up' && <div className="mt-5"><label htmlFor="demo-name" className="block text-sm font-semibold text-[#244b65]">Full name</label><input id="demo-name" type="text" autoComplete="name" required maxLength={40} value={name} onChange={event => setName(event.target.value)} placeholder="Enter your full name" className="mt-2 min-h-12 w-full rounded-md border border-[#cddfe8] px-4 text-[#173b5b]" /></div>}<div className="mt-5"><label htmlFor="demo-email" className="block text-sm font-semibold text-[#244b65]">Email address</label><input id="demo-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="Enter your email" className="mt-2 min-h-12 w-full rounded-md border border-[#cddfe8] px-4 text-[#173b5b]" /></div><div className="mt-5"><label htmlFor="demo-password" className="block text-sm font-semibold text-[#244b65]">Password</label><input id="demo-password" type="password" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} required minLength={6} value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 6 characters" className="mt-2 min-h-12 w-full rounded-md border border-[#cddfe8] px-4 text-[#173b5b]" /></div>{error && <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button type="submit" disabled={loading} className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-md bg-[#174b78] px-5 text-sm font-semibold text-white hover:bg-[#103b60] disabled:cursor-not-allowed disabled:opacity-60" data-tracking-id="btn-9faf63e719fe7889">{loading ? 'Please wait...' : mode === 'sign-in' ? 'Sign in and continue' : 'Create account and continue'} <ArrowRight size={17} aria-hidden="true" /></button></form></> : <><h2 className="mt-3 text-2xl font-semibold text-[#173b5b]">Make it comfortable for you.</h2><p className="mt-2 text-sm leading-6 text-[#526d7f]">These choices are optional and can be changed later in the dashboard.</p><label htmlFor="setup-language" className="mt-6 block text-sm font-semibold text-[#244b65]">Language for the voice assistant</label><select id="setup-language" value={language} onChange={event => setLanguage(event.target.value as VoiceLanguage)} className="mt-2 min-h-12 w-full rounded-md border border-[#cddfe8] bg-white px-3 text-[#173b5b]"><option>English</option><option>Hindi</option><option>Hinglish</option></select><p className="mt-2 text-xs leading-5 text-[#526d7f]">The dashboard itself is not translated.</p><fieldset className="mt-6"><legend className="text-sm font-semibold text-[#244b65]">Accessibility preferences <span className="font-normal">(optional)</span></legend><p className="mt-1 text-xs leading-5 text-[#526d7f]">Select any that apply. Sample routes are not verified for real-world use.</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{options.map(option => <label key={option} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-[#d9e8ee] px-3 text-sm text-[#36566b] has-[:checked]:bg-[#eaf5f8]"><input type="checkbox" checked={preferences.includes(option)} onChange={() => toggle(option)} className="h-4 w-4 accent-[#174b78]" />{option}</label>)}</div></fieldset><button type="button" onClick={() => finish()} className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-md bg-[#174b78] px-5 text-sm font-semibold text-white hover:bg-[#103b60]" data-tracking-id="btn-eef8dd9623d225aa"><Check size={18} aria-hidden="true" /> Save demo choices and continue</button><div className="mt-2 flex flex-wrap justify-between gap-2"><button type="button" onClick={() => setStep(1)} className="min-h-11 text-sm font-semibold text-[#245e7e] hover:underline" data-tracking-id="btn-9f757d852e23ced1">← Back</button><button type="button" onClick={() => finish(true)} className="min-h-11 text-sm font-semibold text-[#245e7e] hover:underline" data-tracking-id="btn-67b4a48d1536f060">Skip preferences</button></div></>}{notice && <div role="alert" className="mt-4 rounded-md bg-[#f0f7fa] p-4 text-sm text-[#36566b]">{notice} <Link href="/dashboard" className="font-semibold underline" data-tracking-id="link-e40cd7888e263efe">Open dashboard</Link></div>}</section></div>
    </main>
  </div>;
}