"use client";
import { ArrowLeft, AudioLines, Check, Info, Languages, Mic, Repeat2, Send, Square, Sparkles, Type, Volume2 } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
;
import Link from 'next/link';
import { getDemoVoiceResponse, type VoiceLanguage } from '../services/api';
import { createRecognition, speakText, speechAvailable, stopSpeech, type VoiceRecognition } from '../services/voiceService';
import { readDemoSettings, saveDemoSettings } from '../services/api';
type Message = {
  id: number;
  role: 'user' | 'assistant';
  text: string;
};
type Status = 'ready' | 'listening' | 'processing' | 'speaking';
export default function VoiceAssistant() {
  const [language, setLanguage] = useState<VoiceLanguage>('English');
  const [largeText, setLargeText] = useState(false);
  const [status, setStatus] = useState<Status>('ready');
  const [transcript, setTranscript] = useState('');
  const [input, setInput] = useState('');
  const [notice, setNotice] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const recognition = useRef<VoiceRecognition | null>(null);
  const requestId = useRef(0);
  const lastResponse = useRef('');
  const statusText = {
    ready: 'Ready when you are',
    listening: 'Listening to you…',
    processing: 'Preparing a sample reply…',
    speaking: 'Reading the sample reply…'
  };
  const prompts = ['Mujhe cardiologist ko dikhana hai.', 'Where is Room 204?', 'Mujhe stairs nahi use karni.', 'Find the nearest accessible washroom.'];
  useEffect(() => {
    const settings = readDemoSettings();
    if (settings) {
      setLanguage(settings.language);
      setLargeText(settings.largeText);
    }
  }, []);
  useEffect(() => () => {
    requestId.current += 1;
    recognition.current?.abort();
    stopSpeech();
  }, []);
  const stop = () => {
    requestId.current += 1;
    if (recognition.current) {
      recognition.current.onend = null;
      recognition.current.onresult = null;
      recognition.current.onerror = null;
      recognition.current.abort();
      recognition.current = null;
    }
    stopSpeech();
    setStatus('ready');
    setTranscript('');
    setNotice('Stopped. You can try again whenever you’re ready.');
  };
  const play = (text: string) => {
    if (!text) return;
    setNotice('');
    const success = speakText(text, language, () => setStatus('speaking'), () => setStatus('ready'), () => {
      setStatus('ready');
      setNotice('Audio playback is unavailable. You can read the reply below.');
    });
    if (!success) setNotice('Audio playback is unavailable in this browser. You can read the reply below.');
  };
  const send = async (message: string) => {
    const value = message.trim();
    if (!value) {
      setNotice('Please enter a message first.');
      return;
    }
    const id = ++requestId.current;
    stopSpeech();
    setNotice('');
    setTranscript('');
    setInput('');
    setStatus('processing');
    setMessages(previous => [...previous, {
      id: Date.now(),
      role: 'user',
      text: value
    }]);
    try {
      const reply = await getDemoVoiceResponse(value, language);
      if (id !== requestId.current) return;
      lastResponse.current = reply;
      setMessages(previous => [...previous, {
        id: Date.now() + 1,
        role: 'assistant',
        text: reply
      }]);
      setStatus('ready');
    } catch {
      if (id === requestId.current) {
        setStatus('ready');
        setNotice('The sample response could not be loaded. Please try again.');
      }
    }
  };
  const listen = () => {
    if (status === 'listening') {
      recognition.current?.stop();
      return;
    }
    if (status !== 'ready') return;
    const instance = createRecognition();
    if (!instance) {
      setNotice('Speech recognition is not available in this browser. Please type your message instead.');
      return;
    }
    setNotice('');
    setTranscript('');
    recognition.current = instance;
    instance.lang = language === 'English' ? 'en-IN' : 'hi-IN';
    instance.continuous = false;
    instance.interimResults = true;
    let finalText = '';
    let failed = false;
    instance.onresult = event => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;else interim += result[0].transcript;
      }
      setTranscript((finalText + ' ' + interim).trim());
    };
    instance.onerror = event => {
      failed = true;
      setStatus('ready');
      const reason = event.error === 'not-allowed' || event.error === 'service-not-allowed' ? 'Microphone permission was denied. Please allow access or type your message.' : 'Speech recognition could not hear you. Please try again or type your message.';
      setNotice(reason);
    };
    instance.onend = () => {
      recognition.current = null;
      if (finalText.trim() && !failed) void send(finalText);else {
        setStatus('ready');
        if (!failed) setNotice('No speech was recognized. Try again or type your message.');
      }
    };
    try {
      instance.start();
      setStatus('listening');
    } catch {
      recognition.current = null;
      setStatus('ready');
      setNotice('The microphone could not start. Please try again or type your message.');
    }
  };
  return <div data-name="Voice assistant" className={largeText ? 'michiraku-root michi-large-text bg-[#f7fafb] text-[#102c49] antialiased' : 'michiraku-root bg-[#f7fafb] text-[#102c49] antialiased'}>
    <a href="#voice-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4" data-tracking-id="link-f1d0d1764958d317">Skip to assistant</a>
    <header data-name="Assistant navigation" className="border-b border-[#e0eaf0] bg-white"><div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:px-12"><Link href="/" className="flex min-h-11 items-center gap-3 rounded-sm" aria-label="MichiRaku home" data-tracking-id="link-542d3e995bda3e9e"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174b78] text-white"><AudioLines size={21} aria-hidden="true" /></span><span className="text-xl font-semibold tracking-tight">MichiRaku</span></Link><div className="flex items-center gap-2"><span className="hidden text-sm text-[#526d7f] sm:inline">Your Voice, Your Way.</span><button type="button" onClick={() => setLargeText(!largeText)} aria-pressed={largeText} aria-label="Toggle large text" className="flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border border-[#cfdee7] bg-white px-3 font-semibold text-[#173b5b] hover:bg-[#edf6fa]" data-tracking-id="btn-640f2d40699f426c"><Type size={17} aria-hidden="true" /> <span className="sr-only">Large text</span></button></div></div></header>
    <main id="voice-main" className="mx-auto max-w-[1320px] px-5 pb-16 pt-8 sm:px-8 lg:px-12 lg:pt-10">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#285d7c] hover:text-[#123e64]" data-tracking-id="link-9970fbd9fda6a2c9"><ArrowLeft size={17} aria-hidden="true" /> Back to home</Link>
      <Link href="/navigation" className="ml-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#285d7c] hover:text-[#123e64]" data-tracking-id="link-09aecb584cef7aff">Explore the sample map →</Link>
      <Link href="/dashboard" className="ml-6 inline-flex min-h-11 items-center text-sm font-semibold text-[#285d7c] hover:text-[#123e64]" data-tracking-id="link-118a4cda5ae756d9">Demo dashboard →</Link>
      <Link href="/hospital" className="ml-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#285d7c] hover:text-[#123e64]" data-tracking-id="link-aca57b8361c83930">Visit the hospital demo →</Link>
      <div className="mt-5 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><div className="flex items-center gap-3"><span className="h-px w-8 bg-[#69aaca]" /><p className="font-mono text-xs tracking-wide text-[#326c8c]">YOUR VOICE, YOUR WAY</p></div><h1 className="mt-4 text-4xl font-light tracking-[-1.5px] text-[#123e64] sm:text-5xl">Talk to MichiRaku</h1><p className="mt-3 max-w-2xl text-base leading-7 text-[#496477]">Ask about a place, in the way that feels natural to you.</p></div><div className="flex items-center gap-3"><Languages size={20} className="text-[#3b7290]" aria-hidden="true" /><label htmlFor="assistant-language" className="text-sm font-medium text-[#274a62]">Language</label><select id="assistant-language" value={language} onChange={e => {
            const next = e.target.value as VoiceLanguage;
            setLanguage(next);
            const settings = readDemoSettings();
            if (settings) saveDemoSettings({
              ...settings,
              language: next
            });
          }} disabled={status !== 'ready'} className="min-h-11 rounded-md border border-[#c9dce6] bg-white px-3 text-sm text-[#173b5b] disabled:opacity-60"><option>English</option><option>Hindi</option><option>Hinglish</option></select></div></div>
      <div data-name="Demo notice" className="mt-7 flex items-start gap-3 rounded-lg border border-[#c9e1ec] bg-[#eaf5fa] px-4 py-4 text-sm leading-6 text-[#28516c]"><Info size={19} className="mt-0.5 shrink-0" aria-hidden="true" /><p><strong>Demo experience.</strong> Replies are simulated, not AI-generated or live directions. Speech recognition depends on your browser and microphone permissions.</p></div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section data-name="Voice controls" className="rounded-xl border border-[#dbe8ef] bg-white p-6 shadow-[0_10px_32px_rgba(25,68,94,0.05)] sm:p-8"><div className="flex items-center justify-between gap-3"><div><p className="font-mono text-xs tracking-wide text-[#4383a3]">01 / VOICE INPUT</p><h2 className="mt-2 text-xl font-semibold text-[#173b5b]">Speak naturally</h2></div><span className="rounded-full bg-[#eaf5f8] px-3 py-2 text-xs font-medium text-[#285e79]">Demo mode</span></div>
          <div className="mt-7 flex flex-col items-center rounded-xl bg-[#f0f7fa] px-5 py-9 text-center"><div className="rounded-full bg-[#dceef5] p-4"><button type="button" onClick={listen} disabled={status === 'processing' || status === 'speaking'} aria-label={status === 'listening' ? 'Finish listening' : 'Talk to MichiRaku'} aria-pressed={status === 'listening'} className="flex h-28 w-28 items-center justify-center rounded-full bg-[#174b78] text-white shadow-[0_10px_25px_rgba(23,75,120,.22)] transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:scale-100" data-tracking-id="btn-8247d58dd35ab8b6"><Mic size={39} strokeWidth={1.7} aria-hidden="true" /></button></div><p className="mt-5 text-lg font-semibold text-[#173b5b]">{status === 'listening' ? 'Tap to finish' : 'Talk to MichiRaku'}</p><p className="mt-1 text-sm text-[#526d7f]">{status === 'listening' ? 'Speak now, then tap to finish.' : 'Tap the microphone to start speaking.'}</p><p role="status" aria-live="polite" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#286789]"><span className="h-2 w-2 rounded-full bg-[#3988ac]" aria-hidden="true" />{statusText[status]}</p></div>
          <div className="mt-5 grid grid-cols-2 gap-3"><button type="button" onClick={stop} className="flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#cddfe8] bg-white px-3 text-sm font-semibold text-[#245473] hover:bg-[#f4f9fb]" data-tracking-id="btn-d8ed3e14da119501"><Square size={16} aria-hidden="true" /> Stop</button><button type="button" onClick={() => play(lastResponse.current)} disabled={!messages.some(m => m.role === 'assistant') || status !== 'ready'} className="flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#cddfe8] bg-white px-3 text-sm font-semibold text-[#245473] hover:bg-[#f4f9fb] disabled:cursor-not-allowed disabled:opacity-40" data-tracking-id="btn-9b3481e89e57a33a"><Repeat2 size={17} aria-hidden="true" /> Repeat reply</button></div>
          <div className="mt-6 border-t border-[#e4edf1] pt-5"><p className="text-sm font-semibold text-[#244b65]">Live transcript</p><p aria-live="polite" className="mt-2 min-h-[48px] rounded-md bg-[#f7fafb] px-4 py-3 text-sm leading-6 text-[#526d7f]">{transcript || 'Your recognized words will appear here.'}</p><p className="mt-2 text-xs leading-5 text-[#5a7585]">Recognition is provided by your browser, not by the simulated assistant.</p></div>
          {notice && <p role="alert" className="mt-4 rounded-md border border-[#d2e3eb] bg-[#f4f9fb] p-3 text-sm leading-6 text-[#365e75]">{notice}</p>}
        </section>
        <section data-name="Conversation" className="overflow-hidden rounded-xl border border-[#dbe8ef] bg-white shadow-[0_10px_32px_rgba(25,68,94,0.05)]"><div className="flex items-center justify-between gap-3 border-b border-[#e5edf1] px-6 py-5"><div><p className="font-mono text-xs tracking-wide text-[#4383a3]">02 / CONVERSATION</p><h2 className="mt-2 text-xl font-semibold text-[#173b5b]">Your conversation</h2></div><span className="flex items-center gap-1.5 rounded-full bg-[#eaf5f8] px-3 py-2 text-xs font-medium text-[#285e79]"><span className="h-2 w-2 rounded-full bg-[#3b87a5]" /> Sample replies</span></div>
          <div aria-live="polite" aria-relevant="additions" className="min-h-[310px] space-y-5 bg-[#fbfdfe] px-5 py-6 sm:px-7"><div className="max-w-[90%]"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#587486]">MichiRaku · Demo</p><div className="rounded-xl rounded-tl-sm border border-[#e0ecf1] bg-white px-4 py-4 text-sm leading-6 text-[#36566b]">Hello! I can show you sample answers about finding a department, a room, or an accessible route. What would you like to try?</div></div>{messages.map(message => <div key={message.id} className={message.role === 'user' ? 'ml-auto max-w-[90%]' : 'max-w-[90%]'}><p className={message.role === 'user' ? 'mb-2 text-right text-xs font-semibold uppercase tracking-wide text-[#587486]' : 'mb-2 text-xs font-semibold uppercase tracking-wide text-[#587486]'}>{message.role === 'user' ? 'You' : 'MichiRaku · Simulated reply'}</p><p className={message.role === 'user' ? 'rounded-xl rounded-tr-sm bg-[#174b78] px-4 py-3 text-sm leading-6 text-white' : 'rounded-xl rounded-tl-sm border border-[#e0ecf1] bg-white px-4 py-3 text-sm leading-6 text-[#36566b]'}>{message.text}</p></div>)}{status === 'processing' && <p className="text-sm text-[#526d7f]">Preparing a sample reply…</p>}</div>
          <div className="border-t border-[#e5edf1] px-5 py-5 sm:px-7"><div className="flex items-center gap-2 text-sm font-semibold text-[#244b65]"><Sparkles size={16} className="text-[#4383a3]" aria-hidden="true" /> Try asking</div><div className="mt-3 flex flex-wrap gap-2">{prompts.map(prompt => <button key={prompt} type="button" disabled={status !== 'ready'} onClick={() => void send(prompt)} className="min-h-11 rounded-full border border-[#d4e5ec] bg-[#f7fbfc] px-4 py-2 text-left text-xs font-medium leading-5 text-[#315b73] hover:bg-[#eaf5f8] disabled:opacity-50" data-tracking-id={`btn-214b7840422de8c6_${prompt}`}>{prompt}</button>)}</div><form onSubmit={event => {
              event.preventDefault();
              void send(input);
            }} className="mt-5"><label htmlFor="assistant-message" className="mb-2 block text-sm font-semibold text-[#244b65]">Or type your message</label><div className="flex gap-2"><input id="assistant-message" type="text" value={input} onChange={event => setInput(event.target.value)} placeholder="Where would you like to go?" disabled={status !== 'ready'} className="min-h-12 min-w-0 flex-1 rounded-md border border-[#cddfe8] bg-white px-4 text-sm text-[#173b5b] placeholder:text-[#718c9a] disabled:opacity-60" /><button type="submit" disabled={status !== 'ready'} className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#174b78] px-4 text-sm font-semibold text-white hover:bg-[#103b60] disabled:opacity-50" data-tracking-id="btn-6da9417a47b3693b"><Send size={16} aria-hidden="true" /><span className="hidden sm:inline">Send</span><span className="sr-only sm:hidden">Send message</span></button></div></form><p className="mt-4 flex items-center gap-2 text-xs text-[#5a7585]"><Check size={15} aria-hidden="true" /> Text input is always available when the assistant is ready.</p></div>
        </section>
      </div><div className="mt-7 flex flex-wrap items-center justify-between gap-3 text-xs leading-5 text-[#617d8d]"><p>Sample hospital information only · Not for real-world navigation</p><span className="flex items-center gap-2"><Volume2 size={15} aria-hidden="true" /> {speechAvailable() ? 'Use Repeat reply to hear a response.' : 'Audio playback may not be available in this browser.'}</span></div>
    </main></div>;
}