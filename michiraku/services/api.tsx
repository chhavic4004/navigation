export type VoiceLanguage = 'English' | 'Hindi' | 'Hinglish';

// Demo data is intentionally isolated so a future API can replace these responses.
export async function getDemoVoiceResponse(message: string, language: VoiceLanguage): Promise<string> {
  const input = message.toLocaleLowerCase();
  const responses = {
    cardiology: { English: 'In this example hospital, take the lift to the first floor. The cardiology department is on your left.', Hindi: 'इस उदाहरण में, लिफ्ट से पहली मंज़िल पर जाएँ। हृदय रोग विभाग आपकी बाईं ओर है।', Hinglish: 'Is example mein lift se first floor par jaiye. Cardiology aapki left taraf hai.' },
    room: { English: 'In this example, Room 204 is on the second floor. Take the lift, then turn right.', Hindi: 'इस उदाहरण में, कमरा 204 दूसरी मंज़िल पर है। लिफ्ट लें, फिर दाईं ओर मुड़ें।', Hinglish: 'Is example mein Room 204 second floor par hai. Lift lijiye, phir right mudiye.' },
    accessible: { English: 'In this example, an accessible route uses the lift and avoids stairs. Please confirm the route with building staff.', Hindi: 'इस उदाहरण का सुगम रास्ता सीढ़ियों से बचता है और लिफ्ट का उपयोग करता है। कृपया भवन के कर्मचारियों से रास्ता पूछें।', Hinglish: 'Is example ka accessible route stairs se bachta hai aur lift use karta hai. Staff se route confirm kar lijiye.' },
    washroom: { English: 'In this example, the accessible washroom is near the ground-floor reception.', Hindi: 'इस उदाहरण में, सुलभ शौचालय भूतल पर रिसेप्शन के पास है।', Hinglish: 'Is example mein accessible washroom ground floor reception ke paas hai.' },
    fallback: { English: 'This demo only has sample answers for cardiology, Room 204, avoiding stairs, and the accessible washroom. It cannot provide real directions.', Hindi: 'इस डेमो में केवल हृदय रोग विभाग, कमरा 204, सीढ़ियों से बचने और सुलभ शौचालय के उदाहरण हैं। यह असली रास्ता नहीं बता सकता।', Hinglish: 'Is demo mein sirf cardiology, Room 204, stairs se bachne aur accessible washroom ke sample answers hain. Yeh real directions nahi de sakta.' }
  };
  let key: keyof typeof responses = 'fallback';
  if (/washroom|toilet|bathroom|शौचालय/.test(input)) key = 'washroom';
  else if (/stair|wheelchair|ramp|सीढ़ी|सीढ|accessible route/.test(input)) key = 'accessible';
  else if (/204|room|कमरा/.test(input)) key = 'room';
  else if (/cardio|heart|heart doctor|हृदय|दिल/.test(input)) key = 'cardiology';
  await new Promise(resolve => setTimeout(resolve, 450));
  return responses[key][language];
}

export type DemoDoctor = { id: string; name: string; speciality: string; location: string; slots: string[] };
export async function getDemoDoctors(): Promise<DemoDoctor[]> {
  return [
    { id: 'd1', name: 'Dr. Asha Mehta', speciality: 'Cardiology', location: 'Cardiology · First floor', slots: ['10:00 AM', '11:30 AM', '2:00 PM'] },
    { id: 'd2', name: 'Dr. Ravi Kapoor', speciality: 'General Medicine', location: 'Consultations · First floor', slots: ['9:30 AM', '11:00 AM', '3:00 PM'] },
    { id: 'd3', name: 'Dr. Neha Rao', speciality: 'Orthopaedics', location: 'Room 204 · Second floor', slots: ['10:30 AM', '12:00 PM', '2:30 PM'] },
    { id: 'd4', name: 'Dr. Arjun Sen', speciality: 'Dermatology', location: 'Consultations · First floor', slots: ['9:00 AM', '12:30 PM', '4:00 PM'] }
  ];
}



export type DemoSettings = { name: string; language: VoiceLanguage; preferences: string[]; largeText: boolean };
export function readDemoSettings(): DemoSettings | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem('michiraku-demo-settings');
    if (!raw) return null;
    const data = JSON.parse(raw);
    return { name: typeof data.name === 'string' ? data.name.slice(0, 40) : '', language: ['English', 'Hindi', 'Hinglish'].includes(data.language) ? data.language : 'English', preferences: Array.isArray(data.preferences) ? data.preferences.filter((v: unknown) => typeof v === 'string') : [], largeText: data.largeText === true };
  } catch { return null; }
}
export function saveDemoSettings(settings: DemoSettings): boolean {
  if (typeof window === 'undefined') return false;
  try { window.sessionStorage.setItem('michiraku-demo-settings', JSON.stringify(settings)); return true; } catch { return false; }
}