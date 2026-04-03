import { useCallback, useEffect, useRef, useState } from "react";

export default function useTextToSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const [supported] = useState(
    typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window
  );
  const [lastError, setLastError] = useState("");
  const utteranceRef = useRef(null);

  useEffect(() => {
    if (!supported) return;

    const hydrateVoices = () => {
      window.speechSynthesis.getVoices();
    };

    hydrateVoices();
    window.speechSynthesis.onvoiceschanged = hydrateVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [supported]);

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  const speak = useCallback((text, onEnd, options = {}) => {
    const { invokeOnFallback = true, onStart } = options;

    if (!text) return false;
    if (!supported) {
      setLastError("Text-to-speech is not supported in this browser.");
      if (invokeOnFallback && typeof onEnd === "function") onEnd();
      return false;
    }

    cancel();
    setLastError("");
    window.speechSynthesis.resume();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.pitch = 1;
    utterance.lang = "en-US";

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find((voice) => /^en(-|_)/i.test(voice.lang)) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;

    utteranceRef.current = utterance;

    let finished = false;
    const fallbackTimer = setTimeout(() => {
      if (finished) return;
      finished = true;
      setSpeaking(false);
      setLastError("Speech output was blocked. Tap Speak Again to continue.");
      if (invokeOnFallback && typeof onEnd === "function") onEnd();
    }, 2500);

    utterance.onstart = () => {
      setSpeaking(true);
      setLastError("");
      clearTimeout(fallbackTimer);
      if (typeof onStart === "function") onStart();
    };
    utterance.onend = () => {
      if (finished) return;
      finished = true;
      clearTimeout(fallbackTimer);
      setSpeaking(false);
      if (typeof onEnd === "function") onEnd();
    };
    utterance.onerror = () => {
      if (finished) return;
      finished = true;
      clearTimeout(fallbackTimer);
      setSpeaking(false);
      setLastError("Unable to play voice output. Tap Speak Again.");
      if (invokeOnFallback && typeof onEnd === "function") onEnd();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  }, [cancel, supported]);

  useEffect(() => () => cancel(), [cancel]);

  return { speak, cancel, speaking, supported, lastError };
}
