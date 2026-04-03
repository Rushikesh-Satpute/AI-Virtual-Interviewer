import { useEffect, useRef } from "react";

export default function useAutoListening({ transcript, listening, onSilence, enabled = true, silenceMs = 2200 }) {
  const timerRef = useRef(null);
  const lastTextRef = useRef("");

  useEffect(() => {
    if (!enabled || !listening) return undefined;

    if (transcript && transcript !== lastTextRef.current) {
      lastTextRef.current = transcript;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (typeof onSilence === "function") {
          onSilence();
        }
      }, silenceMs);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [enabled, listening, onSilence, silenceMs, transcript]);
}
