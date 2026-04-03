import { useCallback, useEffect, useRef, useState } from "react";

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function useSpeechToText({ onResult, onFinalResult } = {}) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [supported] = useState(Boolean(SpeechRecognition));
  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const lastFinalNotifiedRef = useRef("");

  useEffect(() => {
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let rebuiltFinal = "";
      let interim = "";

      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0].transcript.trim();
        if (!text) continue;

        if (result.isFinal) {
          rebuiltFinal += `${text} `;
        } else {
          interim += `${text} `;
        }
      }

      finalTranscriptRef.current = rebuiltFinal.trim();
      const merged = `${finalTranscriptRef.current} ${interim.trim()}`.trim();

      setTranscript(merged);
      if (onResult) onResult(merged);

      if (
        onFinalResult &&
        finalTranscriptRef.current &&
        finalTranscriptRef.current !== lastFinalNotifiedRef.current
      ) {
        lastFinalNotifiedRef.current = finalTranscriptRef.current;
        onFinalResult(finalTranscriptRef.current);
      }
    };

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [onResult, onFinalResult]);

  const start = useCallback(() => {
    if (recognitionRef.current && !listening) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        if (error?.name !== "InvalidStateError") {
          setListening(false);
        }
      }
    }
  }, [listening]);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const hardReset = useCallback(() => {
    finalTranscriptRef.current = "";
    lastFinalNotifiedRef.current = "";
    setTranscript("");
  }, []);

  return {
    listening,
    transcript,
    start,
    stop,
    reset: hardReset,
    supported
  };
}
