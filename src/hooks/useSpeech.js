import { useEffect, useRef } from 'react';

export function useSpeech() {
  const voiceRef = useRef(null);

  useEffect(() => {
    const loadVoices = () => {
      const voices = speechSynthesis.getVoices();
      voiceRef.current =
        voices.find(v => v.lang.startsWith('ko') && /female|woman|girl|yuna|seoyeon|미|여|지/i.test(v.name)) ||
        voices.find(v => v.lang.startsWith('ko')) ||
        null;
    };
    speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
  }, []);

  const speak = (text) => {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.82;
    u.pitch = 1.35;
    if (voiceRef.current) u.voice = voiceRef.current;
    speechSynthesis.speak(u);
  };

  return { speak };
}
