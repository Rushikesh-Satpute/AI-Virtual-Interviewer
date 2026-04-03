import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import AnimatedPage, { fadeInUp, staggerContainer } from "../components/AnimatedPage";
import CameraFeed from "../components/CameraFeed";
import LiveFeedbackPanel from "../components/LiveFeedbackPanel";
import VoiceVisualizer from "../components/VoiceVisualizer";
import { useAuth } from "../context/AuthContext";
import { useInterview } from "../context/InterviewContext";
import useAutoListening from "../hooks/useAutoListening";
import useSpeechToText from "../hooks/useSpeechToText";
import useTextToSpeech from "../hooks/useTextToSpeech";
import {
  getInterviewSessionState,
  sendRealtimeAnswer,
  submitInterviewAnswer
} from "../services/interviewService";

const TOTAL_TURNS = 5;

const formatRemaining = (seconds) => {
  if (seconds === null || seconds === undefined) return "--:--";
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
};

export default function InterviewRoom() {
  const { sessionId } = useParams();
  const { token } = useAuth();
  const { activeQuestion, setActiveQuestion } = useInterview();
  const navigate = useNavigate();

  const [liveInsights, setLiveInsights] = useState({
    analysisStage: "fast",
    liveScore: 0,
    dimensions: {
      technicalAccuracy: 0,
      conceptCoverage: 0,
      answerStructure: 0,
      communicationClarity: 0
    },
    suggestions: []
  });
  const [lastFeedback, setLastFeedback] = useState(null);
  const [status, setStatus] = useState("idle");
  const [confidenceScore, setConfidenceScore] = useState(0);
  const [turnNumber, setTurnNumber] = useState(1);
  const [error, setError] = useState("");
  const [voiceUnlockRequired, setVoiceUnlockRequired] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [timeWindowMinutes, setTimeWindowMinutes] = useState(20);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const realtimeTimerRef = useRef(null);
  const lastRealtimeSnapshotRef = useRef("");
  const lastDeepRunAtRef = useRef(0);
  const lastDeepWordCountRef = useRef(0);
  const realtimeSequenceRef = useRef(0);
  const latestAppliedRealtimeRef = useRef(0);
  const hasAskedInitialQuestionRef = useRef(false);
  const advancingRef = useRef(false);
  const timeWindowHandledRef = useRef(false);

  const { speak, cancel, speaking, lastError: ttsError } = useTextToSpeech();

  const { transcript, listening, start, stop, reset, supported } = useSpeechToText({
    onResult: () => {
      setStatus("listening");
    }
  });

  const resetRealtimeCadence = useCallback(() => {
    lastRealtimeSnapshotRef.current = "";
    lastDeepRunAtRef.current = 0;
    lastDeepWordCountRef.current = 0;
    realtimeSequenceRef.current = 0;
    latestAppliedRealtimeRef.current = 0;
  }, []);

  const askQuestion = useCallback(
    (question, { requireVoice = false } = {}) => {
      if (!question) return;
      setStatus("ai-speaking");
      if (requireVoice) {
        setVoiceUnlockRequired(false);
      }

      const started = speak(question, () => {
        resetRealtimeCadence();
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
        resetRealtimeCadence();
        reset();
        start();
      }

      if (!started && requireVoice) {
        setStatus("awaiting-voice");
        setVoiceUnlockRequired(true);
        setError("Voice output is blocked. Click Speak Again to hear the question.");
      }
    },
    [reset, resetRealtimeCadence, speak, start]
  );

  useEffect(() => {
    let mounted = true;

    const bootstrapSession = async () => {
      try {
        const data = await getInterviewSessionState(token, sessionId);
        if (!mounted) return;

        setTimeWindowMinutes(Number(data.timeWindowMinutes || 20));
        setRemainingSeconds(data.remainingSeconds);

        if (data.status === "completed") {
          navigate(`/report/${sessionId}`);
          return;
        }

        if (data.status === "scheduled") {
          setError(
            `This interview is scheduled for ${new Date(data.scheduledFor).toLocaleString()}. Launch it from dashboard at that time.`
          );
          navigate("/dashboard");
          return;
        }

        if (data.currentQuestion) {
          setActiveQuestion(data.currentQuestion);
        }

        if (typeof data.currentTurn === "number") {
          setTurnNumber(Math.max(1, Math.min(TOTAL_TURNS, Number(data.currentTurn) || 1)));
        }
      } catch (err) {
        if (!mounted) return;
        setError(err.response?.data?.message || "Unable to load interview session");
        navigate("/dashboard");
      } finally {
        if (mounted) {
          setSessionReady(true);
        }
      }
    };

    bootstrapSession();

    return () => {
      mounted = false;
    };
  }, [navigate, sessionId, setActiveQuestion, token]);

  useEffect(() => {
    if (!sessionReady) return;
    if (!activeQuestion) {
      setError("No active question found for this session.");
      navigate("/dashboard");
      return;
    }

    if (!hasAskedInitialQuestionRef.current) {
      hasAskedInitialQuestionRef.current = true;
      askQuestion(activeQuestion, { requireVoice: true });
    }
  }, [activeQuestion, askQuestion, navigate, sessionReady]);

  useEffect(() => {
    if (!sessionReady) return;
    if (remainingSeconds === null || remainingSeconds === undefined) return;
    if (timeWindowHandledRef.current) return;

    const timer = setInterval(() => {
      setRemainingSeconds((previous) => {
        if (previous === null || previous === undefined) return previous;
        const next = Math.max(0, Number(previous) - 1);

        if (next <= 0 && !timeWindowHandledRef.current) {
          timeWindowHandledRef.current = true;
          cancel();
          stop();
          setStatus("time-up");
          setError("Time window ended. Opening your report...");
          setTimeout(() => {
            navigate(`/report/${sessionId}`);
          }, 850);
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [cancel, navigate, remainingSeconds, sessionId, sessionReady, stop]);

  useEffect(() => {
    if (turnNumber !== 1) return;
    if (status === "ai-speaking" && ttsError) {
      setStatus("awaiting-voice");
      setVoiceUnlockRequired(true);
      setError("Tap Speak Again to enable audio and hear the first question.");
    }
  }, [status, ttsError, turnNumber]);

  useEffect(() => {
    if (!sessionReady || !listening || !transcript || transcript.length < 8) return;

    if (realtimeTimerRef.current) clearTimeout(realtimeTimerRef.current);
    realtimeTimerRef.current = setTimeout(async () => {
      try {
        const fullText = transcript.trim();
        const previousText = lastRealtimeSnapshotRef.current;
        const deltaText = fullText.startsWith(previousText)
          ? fullText.slice(previousText.length).trim()
          : fullText;

        if (!deltaText) return;

        const wordCount = fullText.split(/\s+/).filter(Boolean).length;
        const now = Date.now();
        const enoughNewWords = wordCount - lastDeepWordCountRef.current >= 8;
        const shouldRunDeep = now - lastDeepRunAtRef.current > 2200 && enoughNewWords;
        const stage = shouldRunDeep ? "deep" : "fast";
        const requestSeq = realtimeSequenceRef.current + 1;
        realtimeSequenceRef.current = requestSeq;

        const data = await sendRealtimeAnswer(token, {
          sessionId,
          partialAnswer: fullText,
          deltaText,
          stage
        });

        if (requestSeq >= latestAppliedRealtimeRef.current) {
          latestAppliedRealtimeRef.current = requestSeq;
          setLiveInsights(data);
        }

        lastRealtimeSnapshotRef.current = fullText;
        if (shouldRunDeep) {
          lastDeepRunAtRef.current = now;
          lastDeepWordCountRef.current = wordCount;
        }
      } catch (err) {
        if (err.response?.status === 410 && !timeWindowHandledRef.current) {
          timeWindowHandledRef.current = true;
          cancel();
          stop();
          setStatus("time-up");
          setError("Time window ended. Opening your report...");
          setTimeout(() => {
            navigate(`/report/${sessionId}`);
          }, 850);
        }
      }
    }, 220);

    return () => {
      if (realtimeTimerRef.current) clearTimeout(realtimeTimerRef.current);
    };
  }, [cancel, listening, navigate, sessionId, sessionReady, stop, token, transcript]);

  const finalizeAnswer = useCallback(async (answerOverride) => {
    if (!sessionReady || status === "time-up") return;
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
      setLiveInsights(
        data.realtimeInsights || {
          analysisStage: "fast",
          liveScore: 0,
          dimensions: {
            technicalAccuracy: 0,
            conceptCoverage: 0,
            answerStructure: 0,
            communicationClarity: 0
          },
          suggestions: []
        }
      );

      if (typeof data.timeWindowMinutes === "number") {
        setTimeWindowMinutes(Number(data.timeWindowMinutes));
      }
      if (typeof data.remainingSeconds === "number") {
        setRemainingSeconds(Number(data.remainingSeconds));
      }

      if (data.timeWindowEnded) {
        setStatus("time-up");
        setError("Time window ended. Opening your report...");
        setTimeout(() => {
          navigate(`/report/${sessionId}`);
        }, 850);
        return;
      }

      if (data.nextQuestion) {
        setActiveQuestion(data.nextQuestion);
        setTurnNumber((prev) => Math.min(TOTAL_TURNS, prev + 1));
        const nextPrompt = `Score ${data.score}. Next question. ${data.nextQuestion}`;
        setStatus("ai-speaking");
        const started = speak(nextPrompt, () => {
          resetRealtimeCadence();
          reset();
          start();
        });

        if (!started) {
          setStatus("listening");
          resetRealtimeCadence();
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

      if (err.response?.status === 410) {
        setStatus("time-up");
        setError("Time window ended. Opening your report...");
        setTimeout(() => {
          navigate(`/report/${sessionId}`);
        }, 850);
        return;
      }

      setError(err.response?.data?.message || "Failed to submit answer");
      setStatus("listening");
      start();
    } finally {
      advancingRef.current = false;
    }
  }, [activeQuestion, confidenceScore, navigate, reset, resetRealtimeCadence, sessionId, sessionReady, setActiveQuestion, speak, start, status, stop, token, transcript]);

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
    enabled: sessionReady && status !== "time-up" && !speaking,
    silenceMs: 1200
  });

  const headline = useMemo(() => {
    if (!sessionReady) return "Loading interview session...";
    if (!supported) return "Speech recognition not supported in this browser.";
    if (status === "ai-speaking") return "AI is asking your question...";
    if (status === "awaiting-voice") return "Enable voice to hear the question.";
    if (status === "time-up") return "Time window complete.";
    if (status === "processing") return "Analyzing your answer in real-time...";
    if (listening) return "Listening. Keep speaking...";
    return "Preparing interview...";
  }, [listening, sessionReady, status, supported]);

  const timeLeftStyle =
    remainingSeconds !== null && remainingSeconds <= 120
      ? "border-coral/45 bg-coral/10 text-coral"
      : "border-cyan-300/35 bg-cyan-400/10 text-cyan-100";

  return (
    <AnimatedPage>
      <motion.section
        className="grid gap-4 lg:grid-cols-[1fr_330px]"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
      <motion.div className="space-y-4" variants={fadeInUp}>
        <motion.div className="glass rounded-3xl p-6" whileHover={{ y: -1 }} transition={{ duration: 0.2 }}>
          <p className="font-display text-xs uppercase tracking-[0.25em] text-cyan-300">Interview Room</p>
          <h1 className="mt-2 text-2xl font-bold text-cyan-100">{headline}</h1>
          <p className="mt-2 text-sm text-slate-300">Question {turnNumber}/{TOTAL_TURNS}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-slate-200">
              Time Window: {timeWindowMinutes} min
            </span>
            <span className={`rounded-full border px-2.5 py-1 ${timeLeftStyle}`}>
              Time Left: {formatRemaining(remainingSeconds)}
            </span>
          </div>
          <motion.div className="mt-5 rounded-2xl border border-cyan-400/30 bg-black/30 p-4" whileHover={{ y: -1.5 }} transition={{ duration: 0.2 }}>
            <p className="text-xs uppercase tracking-widest text-slate-400">Current Question</p>
            <p className="mt-2 text-lg text-slate-100">{activeQuestion}</p>
          </motion.div>

          <div className="mt-5 grid gap-4 md:grid-cols-[1fr_260px]">
            <motion.div className="rounded-2xl border border-white/10 bg-black/25 p-4" whileHover={{ y: -1.5 }} transition={{ duration: 0.2 }}>
              <p className="text-xs uppercase tracking-widest text-slate-400">Live Transcript</p>
              <p className="mt-3 min-h-36 whitespace-pre-wrap text-slate-100">
                {sessionReady ? transcript || "Start speaking once AI finishes." : "Loading session details..."}
              </p>
            </motion.div>
            <CameraFeed onConfidenceChange={setConfidenceScore} />
          </div>

          <div className="mt-4">
            <VoiceVisualizer active={listening || speaking} />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleSpeakAgain}
              disabled={status === "processing" || status === "time-up" || advancingRef.current || !sessionReady}
              className="mr-3 rounded-xl border border-cyan-300/40 bg-cyan-400/10 px-4 py-2 font-semibold text-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {voiceUnlockRequired ? "Enable Voice & Speak" : "Speak Again"}
            </button>
            <button
              type="button"
              onClick={handleNextQuestion}
              disabled={status === "processing" || status === "time-up" || advancingRef.current || !sessionReady}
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
        </motion.div>
      </motion.div>

      <motion.div variants={fadeInUp}>
      <LiveFeedbackPanel insights={liveInsights} />
      </motion.div>
      </motion.section>
    </AnimatedPage>
  );
}
