export interface VoiceRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type VoiceWindow = Window & { SpeechRecognition?: new () => VoiceRecognition; webkitSpeechRecognition?: new () => VoiceRecognition };

export function createRecognition(): VoiceRecognition | null {
  if (typeof window === 'undefined') return null;
  const browser = window as VoiceWindow;
  const Constructor = browser.SpeechRecognition || browser.webkitSpeechRecognition;
  return Constructor ? new Constructor() : null;
}

export function speechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function speakText(text: string, language: string, onStart: () => void, onEnd: () => void, onError: () => void): boolean {
  if (!speechAvailable()) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === 'Hindi' ? 'hi-IN' : language === 'Hinglish' ? 'en-IN' : 'en-IN';
  utterance.onstart = onStart;
  utterance.onend = onEnd;
  utterance.onerror = onError;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeech(): void {
  if (speechAvailable()) window.speechSynthesis.cancel();
}
