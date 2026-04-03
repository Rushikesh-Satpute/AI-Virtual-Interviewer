import InterviewSession from "../models/InterviewSession.js";
import {
  buildHeuristicRealtimeInsights,
  generateAnswerFeedback,
  generateFollowUpQuestion,
  generateQuestion,
  generateRealtimeFeedback
} from "../services/aiService.js";
import { buildSessionQuestionPool } from "../utils/questionBank.js";

const TOTAL_TURNS = 5;
const DEFAULT_TIME_WINDOW_MINUTES = 20;
const MIN_TIME_WINDOW_MINUTES = 5;
const MAX_TIME_WINDOW_MINUTES = 120;
const SCHEDULE_FUTURE_BUFFER_MS = 15000;

const allowedDomains = [
  "JavaScript",
  "Python",
  "Java",
  "C++",
  "Data Structures & Algorithms",
  "Object-Oriented Programming",
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "Database (SQL / NoSQL)",
  "Machine Learning",
  "Artificial Intelligence",
  "DevOps",
  "HR / Behavioral",
  // Legacy values kept for backwards compatibility with older sessions.
  "DSA",
  "Web Dev",
  "Core CS",
  "HR"
];
const allowedDifficulty = ["Easy", "Medium", "Hard"];
const allowedExperience = ["Fresher", "1-2 yrs", "3+ yrs"];

const avg = (numbers) => {
  if (!numbers.length) return 0;
  return Math.round((numbers.reduce((sum, n) => sum + n, 0) / numbers.length) * 10) / 10;
};

const mergeUnique = (a = [], b = []) => [...new Set([...(a || []), ...(b || [])])];

const normalizeTimeWindowMinutes = (value) => {
  const parsed = Math.round(Number(value));
  if (!Number.isFinite(parsed)) return DEFAULT_TIME_WINDOW_MINUTES;
  return parsed;
};

const parseScheduleDate = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
};

const getRemainingMs = (session) => {
  if (!session.startedAt || !session.timeWindowMinutes) return null;
  const endsAtMs =
    new Date(session.startedAt).getTime() + Number(session.timeWindowMinutes) * 60 * 1000;
  return endsAtMs - Date.now();
};

const buildTimeWindowPayload = (session) => {
  const remainingMs = getRemainingMs(session);
  return {
    timeWindowMinutes: Number(session.timeWindowMinutes || DEFAULT_TIME_WINDOW_MINUTES),
    scheduledFor: session.scheduledFor || null,
    startedAt: session.startedAt || null,
    remainingSeconds:
      remainingMs === null ? null : Math.max(0, Math.ceil(remainingMs / 1000))
  };
};

const completeIfWindowElapsed = async (session) => {
  if (session.status !== "active") return false;
  const remainingMs = getRemainingMs(session);
  if (remainingMs === null || remainingMs > 0) return false;
  session.status = "completed";
  await session.save();
  return true;
};

const getCurrentTurnIndex = (session) => session.turns.findIndex((turn) => !turn.answeredAt);

const resolveFirstQuestion = async ({
  domain,
  difficulty,
  experience,
  questionPool = [],
  askedQuestions = []
}) => {
  const poolQuestion = (questionPool[0] || "").trim();
  if (poolQuestion) return poolQuestion;

  const generated = await generateQuestion({
    domain,
    difficulty,
    experience,
    askedQuestions
  });

  return (generated?.question || "Tell me about a project you are proud of.").trim();
};

export const startInterview = async (req, res) => {
  const {
    domain,
    difficulty,
    experience,
    scheduledFor,
    timeWindowMinutes
  } = req.body;

  if (!allowedDomains.includes(domain) || !allowedDifficulty.includes(difficulty) || !allowedExperience.includes(experience)) {
    return res.status(400).json({ message: "Invalid interview setup" });
  }

  const parsedTimeWindow = normalizeTimeWindowMinutes(timeWindowMinutes);
  if (
    parsedTimeWindow < MIN_TIME_WINDOW_MINUTES ||
    parsedTimeWindow > MAX_TIME_WINDOW_MINUTES
  ) {
    return res.status(400).json({
      message: `Time window must be between ${MIN_TIME_WINDOW_MINUTES} and ${MAX_TIME_WINDOW_MINUTES} minutes`
    });
  }

  const parsedScheduleDate = parseScheduleDate(scheduledFor);
  if (scheduledFor && !parsedScheduleDate) {
    return res.status(400).json({ message: "Invalid schedule time" });
  }

  if (parsedScheduleDate && parsedScheduleDate.getTime() < Date.now() - 60000) {
    return res.status(400).json({ message: "Schedule time cannot be in the past" });
  }

  const questionPool = buildSessionQuestionPool({
    domain,
    difficulty,
    experience,
    count: 12
  });

  const firstQuestionText = await resolveFirstQuestion({
    domain,
    difficulty,
    experience,
    questionPool,
    askedQuestions: []
  });

  const isScheduled =
    Boolean(parsedScheduleDate) &&
    parsedScheduleDate.getTime() - Date.now() > SCHEDULE_FUTURE_BUFFER_MS;

  const session = await InterviewSession.create({
    user: req.user._id,
    domain,
    difficulty,
    experience,
    status: isScheduled ? "scheduled" : "active",
    scheduledFor: isScheduled ? parsedScheduleDate : null,
    startedAt: isScheduled ? null : new Date(),
    timeWindowMinutes: parsedTimeWindow,
    questionPool,
    turns: [
      {
        question: firstQuestionText
      }
    ]
  });

  if (isScheduled) {
    return res.status(201).json({
      sessionId: session._id,
      status: session.status,
      message: "Interview scheduled successfully",
      ...buildTimeWindowPayload(session)
    });
  }

  return res.status(201).json({
    sessionId: session._id,
    status: session.status,
    firstQuestion: firstQuestionText,
    ...buildTimeWindowPayload(session)
  });
};

export const launchInterview = async (req, res) => {
  const session = await InterviewSession.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  if (session.status === "completed") {
    return res.status(409).json({
      message: "Interview already completed",
      finalReportReady: true
    });
  }

  if (
    session.status === "scheduled" &&
    session.scheduledFor &&
    Date.now() + 1000 < new Date(session.scheduledFor).getTime()
  ) {
    return res.status(409).json({
      message: `Interview is scheduled for ${new Date(session.scheduledFor).toLocaleString()}`,
      ...buildTimeWindowPayload(session)
    });
  }

  if (session.status === "scheduled") {
    session.status = "active";
    session.startedAt = new Date();
  }

  if (session.status === "active" && !session.startedAt) {
    session.startedAt = new Date();
  }

  if (!session.turns.length) {
    const firstQuestionText = await resolveFirstQuestion({
      domain: session.domain,
      difficulty: session.difficulty,
      experience: session.experience,
      questionPool: session.questionPool,
      askedQuestions: []
    });
    session.turns.push({ question: firstQuestionText });
  }

  const expired = await completeIfWindowElapsed(session);
  if (expired) {
    return res.status(410).json({
      message: "Interview time window ended",
      finalReportReady: true,
      ...buildTimeWindowPayload(session)
    });
  }

  const currentTurnIndex = getCurrentTurnIndex(session);
  if (currentTurnIndex === -1) {
    session.status = "completed";
    await session.save();
    return res.status(409).json({
      message: "Interview already completed",
      finalReportReady: true
    });
  }

  await session.save();

  return res.json({
    sessionId: session._id,
    status: session.status,
    firstQuestion: session.turns[currentTurnIndex].question,
    currentTurn: Math.min(TOTAL_TURNS, currentTurnIndex + 1),
    totalTurns: TOTAL_TURNS,
    ...buildTimeWindowPayload(session)
  });
};

export const getSessionState = async (req, res) => {
  const session = await InterviewSession.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  await completeIfWindowElapsed(session);

  const currentTurnIndex = getCurrentTurnIndex(session);

  return res.json({
    sessionId: session._id,
    status: session.status,
    domain: session.domain,
    difficulty: session.difficulty,
    experience: session.experience,
    currentQuestion: currentTurnIndex === -1 ? null : session.turns[currentTurnIndex].question,
    currentTurn:
      currentTurnIndex === -1
        ? Math.min(TOTAL_TURNS, session.turns.length)
        : Math.min(TOTAL_TURNS, currentTurnIndex + 1),
    totalTurns: TOTAL_TURNS,
    ...buildTimeWindowPayload(session)
  });
};

export const realtimeFeedback = async (req, res) => {
  const { sessionId, partialAnswer = "", deltaText = "", stage = "fast" } = req.body;

  const session = await InterviewSession.findOne({ _id: sessionId, user: req.user._id });
  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  if (session.status === "scheduled") {
    return res.status(409).json({
      message: `Interview is scheduled for ${new Date(session.scheduledFor).toLocaleString()}`,
      ...buildTimeWindowPayload(session)
    });
  }

  if (session.status === "completed") {
    return res.status(409).json({ message: "Interview already completed" });
  }

  const expired = await completeIfWindowElapsed(session);
  if (expired) {
    return res.status(410).json({
      message: "Interview time window ended",
      finalReportReady: true,
      ...buildTimeWindowPayload(session)
    });
  }

  const currentTurnIndex = getCurrentTurnIndex(session);
  if (currentTurnIndex === -1) {
    return res.status(409).json({ message: "No active question for realtime analysis" });
  }

  const currentTurn = session.turns[currentTurnIndex];
  const fastInsights = buildHeuristicRealtimeInsights({
    question: currentTurn.question,
    partialAnswer,
    deltaText,
    domain: session.domain,
    stage: "fast"
  });

  const wordCount = partialAnswer.trim().split(/\s+/).filter(Boolean).length;
  const shouldRunDeep = stage === "deep" && wordCount >= 12;

  if (!shouldRunDeep) {
    return res.json({
      ...fastInsights,
      analysisStage: "fast"
    });
  }

  const deepInsights = await generateRealtimeFeedback({
    question: currentTurn.question,
    partialAnswer,
    deltaText,
    domain: session.domain,
    stage: "deep"
  });

  const merged = {
    ...fastInsights,
    ...deepInsights,
    analysisStage: "deep",
    dimensions: {
      ...fastInsights.dimensions,
      ...(deepInsights?.dimensions || {})
    },
    detectedKeywords: mergeUnique(fastInsights.detectedKeywords, deepInsights.detectedKeywords),
    missingKeywords: mergeUnique(deepInsights.missingKeywords, fastInsights.missingKeywords).slice(0, 6),
    suggestions: mergeUnique(deepInsights.suggestions, fastInsights.suggestions).slice(0, 4),
    coachingMove: deepInsights.coachingMove || fastInsights.coachingMove
  };

  return res.json(merged);
};

export const submitAnswer = async (req, res) => {
  const { sessionId, answer, confidenceScore = 0, question } = req.body;

  if (!answer || !answer.trim()) {
    return res.status(400).json({ message: "Answer is required" });
  }

  const session = await InterviewSession.findOne({ _id: sessionId, user: req.user._id });
  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  if (session.status === "scheduled") {
    return res.status(409).json({
      message: `Interview is scheduled for ${new Date(session.scheduledFor).toLocaleString()}`,
      ...buildTimeWindowPayload(session)
    });
  }

  if (session.status === "completed") {
    return res.status(409).json({
      message: "Interview already completed",
      finalReportReady: true
    });
  }

  const expired = await completeIfWindowElapsed(session);
  if (expired) {
    return res.status(410).json({
      message: "Interview time window ended",
      finalReportReady: true,
      ...buildTimeWindowPayload(session)
    });
  }

  const currentTurnIndex = getCurrentTurnIndex(session);
  if (currentTurnIndex === -1) {
    return res.status(409).json({ message: "No pending question to answer" });
  }

  const currentTurn = session.turns[currentTurnIndex];

  if (question && question.trim() !== currentTurn.question) {
    return res.status(409).json({
      message: "Stale question submission. Please answer the current question.",
      currentQuestion: currentTurn.question
    });
  }

  // Keep final-answer path fast while preserving richer realtime schema.
  const liveInsights = buildHeuristicRealtimeInsights({
    question: currentTurn.question,
    partialAnswer: answer,
    deltaText: answer,
    domain: session.domain,
    stage: "fast"
  });

  const feedback = await generateAnswerFeedback({
    question: currentTurn.question,
    answer,
    domain: session.domain,
    difficulty: session.difficulty,
    experience: session.experience
  });

  session.turns[currentTurnIndex].answer = answer;
  session.turns[currentTurnIndex].answeredAt = new Date();
  session.turns[currentTurnIndex].feedback = {
    ...feedback,
    liveInsights
  };

  const askedQuestions = session.turns.map((turn) => turn.question);
  const remainingPoolQuestions = (session.questionPool || []).filter(
    (question) => !askedQuestions.includes(question)
  );

  let nextQuestionText = (remainingPoolQuestions[0] || "").trim();

  if (!nextQuestionText) {
    const followUp = await generateFollowUpQuestion({
      domain: session.domain,
      difficulty: session.difficulty,
      experience: session.experience,
      question: currentTurn.question,
      answer,
      score: feedback.score || 0,
      askedQuestions
    });

    nextQuestionText = (followUp?.question || "").trim();
    if (!nextQuestionText) {
      nextQuestionText = `Can you expand your previous answer with one concrete ${session.domain} example?`;
    }
    if (askedQuestions.includes(nextQuestionText)) {
      nextQuestionText = `${nextQuestionText} (focus on a different angle this time)`;
    }
  }

  const totalTurnsAfterCurrent = currentTurnIndex + 1;
  const remainingMsAfterAnswer = getRemainingMs(session);
  const timeWindowEnded = remainingMsAfterAnswer !== null && remainingMsAfterAnswer <= 0;
  const shouldEnd = totalTurnsAfterCurrent >= TOTAL_TURNS || timeWindowEnded;

  if (!shouldEnd) {
    session.turns.push({ question: nextQuestionText });
  } else {
    session.status = "completed";
  }

  const scores = session.turns
    .map((turn) => turn.feedback?.score)
    .filter((score) => typeof score === "number");

  const communicationScores = session.turns
    .map((turn) => turn.feedback?.communicationScore)
    .filter((score) => typeof score === "number");

  session.overallScore = avg(scores);
  session.communicationScore = avg(communicationScores);
  session.confidenceScore = Math.round((Number(session.confidenceScore || 0) + Number(confidenceScore || 0)) / 2);

  const allStrengths = session.turns.flatMap((turn) => turn.feedback?.strengths || []);
  const allWeaknesses = session.turns.flatMap((turn) => turn.feedback?.weaknesses || []);

  session.domainAnalysis = {
    strengths: [...new Set(allStrengths)].slice(0, 6),
    gaps: [...new Set(allWeaknesses)].slice(0, 6)
  };

  session.suggestions = [
    "Use STAR or structured format for behavioral answers",
    "State assumptions explicitly before diving deep",
    "Include one practical example in every answer"
  ];

  await session.save();

  res.json({
    score: feedback.score,
    feedback,
    realtimeInsights: liveInsights,
    nextQuestion: shouldEnd ? null : nextQuestionText,
    status: session.status,
    finalReportReady: shouldEnd,
    timeWindowEnded,
    ...buildTimeWindowPayload(session)
  });
};

export const getReport = async (req, res) => {
  const session = await InterviewSession.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!session) {
    return res.status(404).json({ message: "Report not found" });
  }

  res.json({
    id: session._id,
    domain: session.domain,
    difficulty: session.difficulty,
    experience: session.experience,
    overallScore: session.overallScore,
    communicationScore: session.communicationScore,
    confidenceScore: session.confidenceScore,
    suggestions: session.suggestions,
    domainAnalysis: session.domainAnalysis,
    turns: session.turns,
    status: session.status,
    createdAt: session.createdAt,
    scheduledFor: session.scheduledFor || null,
    startedAt: session.startedAt || null,
    timeWindowMinutes: Number(session.timeWindowMinutes || DEFAULT_TIME_WINDOW_MINUTES)
  });
};

export const getHistory = async (req, res) => {
  const sessions = await InterviewSession.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .select(
      "domain difficulty experience overallScore communicationScore confidenceScore status createdAt scheduledFor startedAt timeWindowMinutes"
    );

  res.json(sessions);
};
