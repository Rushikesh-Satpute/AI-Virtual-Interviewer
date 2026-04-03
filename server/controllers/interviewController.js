import InterviewSession from "../models/InterviewSession.js";
import {
  generateAnswerFeedback,
  generateFollowUpQuestion,
  generateQuestion,
  generateRealtimeFeedback
} from "../services/aiService.js";
import { buildSessionQuestionPool } from "../utils/questionBank.js";

const allowedDomains = ["DSA", "Web Dev", "Core CS", "HR"];
const allowedDifficulty = ["Easy", "Medium", "Hard"];
const allowedExperience = ["Fresher", "1-2 yrs", "3+ yrs"];

const avg = (numbers) => {
  if (!numbers.length) return 0;
  return Math.round((numbers.reduce((sum, n) => sum + n, 0) / numbers.length) * 10) / 10;
};

export const startInterview = async (req, res) => {
  const { domain, difficulty, experience } = req.body;

  if (!allowedDomains.includes(domain) || !allowedDifficulty.includes(difficulty) || !allowedExperience.includes(experience)) {
    return res.status(400).json({ message: "Invalid interview setup" });
  }

  const questionPool = buildSessionQuestionPool({
    domain,
    difficulty,
    experience,
    count: 12
  });

  let firstQuestionText = questionPool[0];
  if (!firstQuestionText) {
    const firstQuestion = await generateQuestion({ domain, difficulty, experience, askedQuestions: [] });
    firstQuestionText = firstQuestion.question;
  }

  const session = await InterviewSession.create({
    user: req.user._id,
    domain,
    difficulty,
    experience,
    questionPool,
    turns: [
      {
        question: firstQuestionText
      }
    ]
  });

  return res.status(201).json({
    sessionId: session._id,
    firstQuestion: firstQuestionText
  });
};

export const realtimeFeedback = async (req, res) => {
  const { sessionId, partialAnswer } = req.body;

  const session = await InterviewSession.findOne({ _id: sessionId, user: req.user._id });
  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  const currentTurn = session.turns[session.turns.length - 1];
  const liveInsights = await generateRealtimeFeedback({
    question: currentTurn.question,
    partialAnswer,
    domain: session.domain
  });

  res.json(liveInsights);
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

  const currentTurnIndex = session.turns.findIndex((turn) => !turn.answeredAt);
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

  // Keep final-answer path fast by using lightweight synchronous insights
  // instead of another model call (realtime feedback already runs during speech).
  const tokenCount = answer
    .split(/\s+/)
    .map((word) => word.trim())
    .filter(Boolean).length;
  const liveInsights = {
    liveScore: Math.min(10, Math.max(1, Math.round(tokenCount / 12))),
    detectedKeywords: [],
    missingKeywords: tokenCount < 25 ? ["Add one concrete example", "Mention trade-offs"] : [],
    suggestions: ["Keep your answer structured: context, approach, result"]
  };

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
  const shouldEnd = totalTurnsAfterCurrent >= 5;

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
    finalReportReady: shouldEnd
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
    createdAt: session.createdAt
  });
};

export const getHistory = async (req, res) => {
  const sessions = await InterviewSession.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .select("domain difficulty experience overallScore communicationScore confidenceScore status createdAt");

  res.json(sessions);
};
