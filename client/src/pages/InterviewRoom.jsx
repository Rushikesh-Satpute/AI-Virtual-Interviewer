import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CameraFeed from "../components/CameraFeed";
import LiveFeedbackPanel from "../components/LiveFeedbackPanel";
import VoiceVisualizer from "../components/VoiceVisualizer";
import { useAuth } from "../context/AuthContext";
import { useInterview } from "../context/InterviewContext";
import useAutoListening from "../hooks/useAutoListening";
import useSpeechToText from "../hooks/useSpeechToText";
import useTextToSpeech from "../hooks/useTextToSpeech";
import { sendRealtimeAnswer, submitInterviewAnswer } from "../services/interviewService";

const TOTAL_TURNS = 5;

export default function InterviewRoom() {
  const { sessionId } = useParams();
  const { token } = useAuth();
  const { activeQuestion, setActiveQuestion } = useInterview();
  const navigate = useNavigate();

  const [liveInsights, setLiveInsights] = useState({ liveScore: 0, suggestions: [] });
  const [lastFeedback, setLastFeedback] = useState(null);
  const [status, setStatus] = useState("idle");
  const [confidenceScore, setConfidenceScore] = useState(0);
  const [turnNumber, setTurnNumber] = useState(1);
  const [error, setError] = useState("");
  const [voiceUnlockRequired, setVoiceUnlockRequired] = useState(false);
  const realtimeTimerRef = useRef(null);
  const hasAskedInitialQuestionRef = useRef(false);
  const advancingRef = useRef(false);

  const { speak, cancel, speaking, lastError: ttsError } = useTextToSpeech();

  const { transcript, listening, start, stop, reset, supported } = useSpeechToText({
    onResult: () => {
      setStatus("listening");
    }
  });

  const askQuestion = useCallback(
    (question, { requireVoice = false } = {}) => {
      if (!question) return;
      setStatus("ai-speaking");
      if (requireVoice) {
        setVoiceUnlockRequired(false);
      }

      const started = speak(question, () => {
        reset();
        start();
      }, {
        invokeOnFallback: !requireVoice,
        onStart: () => {
          setVoiceUnlockRequired(false);
          setError("");
        }
      });

      // If speech is blocked by browser policy, keep interview interactive.
      if (!started && !requireVoice) {
        setStatus("listening");
        reset();
        start();
      }

      if (!started && requireVoice) {
        setStatus("awaiting-voice");
        setVoiceUnlockRequired(true);
        setError("Voice output is blocked. Click Speak Again to hear the question.");
      }
    },
    [reset, speak, start]
  );

  useEffect(() => {
    if (!activeQuestion) {
      navigate("/setup");
      return;
    }
    if (!hasAskedInitialQuestionRef.current) {
      hasAskedInitialQuestionRef.current = true;
      askQuestion(activeQuestion, { requireVoice: true });
    }
  }, [activeQuestion, askQuestion, navigate]);

  useEffect(() => {
    if (turnNumber !== 1) return;
    if (status === "ai-speaking" && ttsError) {
      setStatus("awaiting-voice");
      setVoiceUnlockRequired(true);
      setError("Tap Speak Again to enable audio and hear the first question.");
    }
  }, [status, ttsError, turnNumber]);

  useEffect(() => {
    if (!listening || !transcript || transcript.length < 10) return;

    if (realtimeTimerRef.current) clearTimeout(realtimeTimerRef.current);
    realtimeTimerRef.current = setTimeout(async () => {
      try {
        const data = await sendRealtimeAnswer(token, {
          sessionId,
          partialAnswer: transcript
        });
        setLiveInsights(data);
      } catch {
        // Ignore transient realtime feedback errors
      }
    }, 250);

    return () => {
      if (realtimeTimerRef.current) clearTimeout(realtimeTimerRef.current);
    };
  }, [listening, sessionId, token, transcript]);

  const finalizeAnswer = useCallback(async (answerOverride) => {
    if (advancingRef.current) return;

    const answerText = (answerOverride ?? transcript).trim();
    if (!answerText) return;

    advancingRef.current = true;
    setStatus("processing");
    setError("");
    stop();

    try {
      const data = await submitInterviewAnswer(token, {
        sessionId,
        answer: answerText,
        confidenceScore,
        question: activeQuestion
      });

      setLastFeedback(data.feedback);
      setLiveInsights(data.realtimeInsights || {});

      if (data.nextQuestion) {
        setActiveQuestion(data.nextQuestion);
        setTurnNumber((prev) => Math.min(TOTAL_TURNS, prev + 1));
        const nextPrompt = `Score ${data.score}. Next question. ${data.nextQuestion}`;
        setStatus("ai-speaking");
        const started = speak(nextPrompt, () => {
          reset();
          start();
        });

        if (!started) {
          setStatus("listening");
          reset();
          start();
        }
      } else {
        const endingSpeech = `Final score ${data.score}. Opening your report.`;
        const started = speak(endingSpeech, () => {
          navigate(`/report/${sessionId}`);
        });

        if (!started) {
          navigate(`/report/${sessionId}`);
        }
      }
    } catch (err) {
      const serverCurrentQuestion = err.response?.data?.currentQuestion;
      if (serverCurrentQuestion) {
        setActiveQuestion(serverCurrentQuestion);
      }
      setError(err.response?.data?.message || "Failed to submit answer");
      setStatus("listening");
      start();
    } finally {
      advancingRef.current = false;
    }
  }, [activeQuestion, confidenceScore, navigate, reset, sessionId, setActiveQuestion, speak, start, stop, token, transcript]);

  const handleNextQuestion = useCallback(() => {
    if (status === "processing" || advancingRef.current) return;
    cancel();
    stop();
    const manualAnswer = transcript.trim() || "Skip this question and move to the next one.";
    finalizeAnswer(manualAnswer);
  }, [cancel, finalizeAnswer, status, stop, transcript]);

  const handleSpeakAgain = useCallback(() => {
    if (!activeQuestion || status === "processing") return;
    setVoiceUnlockRequired(false);
    askQuestion(activeQuestion, { requireVoice: true });
  }, [activeQuestion, askQuestion, status]);

  useAutoListening({
    transcript,
    listening,
    onSilence: finalizeAnswer,
    enabled: !speaking,
    silenceMs: 1200
  });

  const headline = useMemo(() => {
    if (!supported) return "Speech recognition not supported in this browser.";
    if (status === "ai-speaking") return "AI is asking your question...";
    if (status === "awaiting-voice") return "Enable voice to hear the question.";
    if (status === "processing") return "Analyzing your answer in real-time...";
    if (listening) return "Listening. Keep speaking...";
    return "Preparing interview...";
  }, [listening, status, supported]);

  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_330px]">
      <div className="space-y-4">
        <div className="glass rounded-3xl p-6">
          <p className="font-display text-xs uppercase tracking-[0.25em] text-cyan-300">Interview Room</p>
          <h1 className="mt-2 text-2xl font-bold text-cyan-100">{headline}</h1>
          <p className="mt-2 text-sm text-slate-300">Question {turnNumber}/{TOTAL_TURNS}</p>
          <div className="mt-5 rounded-2xl border border-cyan-400/30 bg-black/30 p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Current Question</p>
            <p className="mt-2 text-lg text-slate-100">{activeQuestion}</p>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-[1fr_260px]">
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <p className="text-xs uppercase tracking-widest text-slate-400">Live Transcript</p>
              <p className="mt-3 min-h-36 whitespace-pre-wrap text-slate-100">{transcript || "Start speaking once AI finishes."}</p>
            </div>
            <CameraFeed onConfidenceChange={setConfidenceScore} />
          </div>

          <div className="mt-4">
            <VoiceVisualizer active={listening || speaking} />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleSpeakAgain}
              disabled={status === "processing" || advancingRef.current}
              className="mr-3 rounded-xl border border-cyan-300/40 bg-cyan-400/10 px-4 py-2 font-semibold text-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {voiceUnlockRequired ? "Enable Voice & Speak" : "Speak Again"}
            </button>
            <button
              type="button"
              onClick={handleNextQuestion}
              disabled={status === "processing" || advancingRef.current}
              className="rounded-xl bg-gradient-to-r from-accent to-coral px-4 py-2 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next Question
            </button>
          </div>

          {lastFeedback && (
            <div className="mt-5 rounded-2xl border border-lime/30 bg-lime/5 p-4 text-sm">
              <p className="font-semibold text-lime">Latest Feedback: {lastFeedback.score}/10</p>
              <p className="mt-1 text-slate-200">Strengths: {(lastFeedback.strengths || []).join(", ")}</p>
              <p className="mt-1 text-slate-300">Weaknesses: {(lastFeedback.weaknesses || []).join(", ")}</p>
            </div>
          )}

          {error && <p className="mt-3 text-sm text-coral">{error}</p>}
          {ttsError && <p className="mt-2 text-sm text-amber-300">{ttsError}</p>}
        </div>
      </div>

      <LiveFeedbackPanel insights={liveInsights} />
    </section>
  );
}
