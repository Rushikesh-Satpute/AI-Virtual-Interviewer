import OpenAI from "openai";
import {
  FEEDBACK_PROMPT,
  FOLLOWUP_PROMPT,
  QUESTION_PROMPT,
  REALTIME_FEEDBACK_PROMPT
} from "../utils/prompts.js";

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const extractJson = (text) => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("No JSON object found in model output");
  }
  return JSON.parse(text.slice(start, end + 1));
};

const clampScore = (value) => Math.max(0, Math.min(10, Math.round(value)));

const DOMAIN_KEYWORDS = {
  "Data Structures & Algorithms": ["complexity", "array", "tree", "graph", "hash", "dp", "recursion"],
  DSA: ["complexity", "array", "tree", "graph", "hash", "dp", "recursion"],
  JavaScript: ["closure", "async", "promise", "event loop", "scope", "prototype"],
  Python: ["list", "dict", "generator", "decorator", "asyncio", "class"],
  Java: ["jvm", "thread", "interface", "class", "gc", "synchronized"],
  "C++": ["pointer", "reference", "raii", "template", "memory", "move"],
  "Object-Oriented Programming": ["encapsulation", "inheritance", "polymorphism", "abstraction", "solid"],
  "Frontend Development": ["render", "state", "component", "accessibility", "performance", "css"],
  "Backend Development": ["api", "scaling", "auth", "latency", "database", "queue"],
  "Full Stack Development": ["frontend", "backend", "api", "cache", "deployment", "architecture"],
  "Database (SQL / NoSQL)": ["index", "query", "transaction", "replication", "schema", "normalization"],
  "Machine Learning": ["model", "feature", "training", "validation", "overfitting", "inference"],
  "Artificial Intelligence": ["llm", "prompt", "hallucination", "inference", "reasoning", "evaluation"],
  DevOps: ["ci", "cd", "docker", "kubernetes", "monitoring", "deployment"],
  "HR / Behavioral": ["ownership", "impact", "team", "challenge", "result", "stakeholder"],
  HR: ["ownership", "impact", "team", "challenge", "result", "stakeholder"],
  "Web Dev": ["architecture", "performance", "security", "api", "frontend", "backend"],
  "Core CS": ["os", "dbms", "network", "consistency", "process", "thread"]
};

const unique = (items) => [...new Set(items)].filter(Boolean);

const extractDetectedKeywords = (text, domain) => {
  const lower = text.toLowerCase();
  const keywords = DOMAIN_KEYWORDS[domain] || ["example", "trade-off", "approach", "result"];
  return keywords.filter((keyword) => lower.includes(keyword.toLowerCase()));
};

export const buildHeuristicRealtimeInsights = ({
  question,
  partialAnswer = "",
  deltaText = "",
  domain,
  stage = "fast"
}) => {
  const answer = partialAnswer.trim();
  const words = answer.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentenceCount = answer
    .split(/[.!?]+/)
    .map((chunk) => chunk.trim())
    .filter(Boolean).length;

  const lower = answer.toLowerCase();
  const hasStructure = /(first|second|finally|approach|step|because|therefore|result)/i.test(answer);
  const hasExample = /(example|for instance|for example|in practice|real world|scenario)/i.test(answer);
  const hasTradeOff = /(trade-off|tradeoff|pros and cons|however|on the other hand)/i.test(answer);
  const fillerHits = (lower.match(/\b(um|uh|like|you know|basically|actually)\b/g) || []).length;

  const detectedKeywords = extractDetectedKeywords(answer, domain);
  const domainKeywordCount = (DOMAIN_KEYWORDS[domain] || []).length || 1;
  const coverageRatio = detectedKeywords.length / domainKeywordCount;

  const technicalAccuracy = clampScore(2 + coverageRatio * 8 + (hasTradeOff ? 1 : 0));
  const conceptCoverage = clampScore(2 + coverageRatio * 8 + (hasExample ? 0.5 : 0));
  const answerStructure = clampScore(2 + (hasStructure ? 4 : 0) + (sentenceCount >= 2 ? 2 : 0) + (hasExample ? 1 : 0));
  const communicationClarity = clampScore(3 + Math.min(3, sentenceCount) + (fillerHits <= 2 ? 2 : 0));

  const liveScore = clampScore(
    technicalAccuracy * 0.36 +
      conceptCoverage * 0.28 +
      answerStructure * 0.2 +
      communicationClarity * 0.16
  );

  const missingKeywords = unique(
    (DOMAIN_KEYWORDS[domain] || []).filter((kw) => !detectedKeywords.includes(kw)).slice(0, 5)
  );

  const suggestions = unique([
    !hasStructure ? "Use a clear structure: context, approach, and result." : "Keep the structure concise and focused.",
    !hasExample ? "Add one concrete real-world example." : "Add measurable impact from your example.",
    !hasTradeOff && domain !== "HR / Behavioral" ? "Mention one trade-off or limitation." : ""
  ]).slice(0, 3);

  const coachingMove = !hasStructure
    ? "Start with a one-line definition, then explain your approach."
    : !hasExample
      ? "Add a practical example that proves your point."
      : "Close with trade-offs and why your approach is best.";

  const analysisStage = stage === "deep" ? "deep" : "fast";

  return {
    analysisStage,
    liveScore,
    dimensions: {
      technicalAccuracy,
      conceptCoverage,
      answerStructure,
      communicationClarity
    },
    detectedKeywords,
    missingKeywords,
    suggestions,
    coachingMove,
    partialWordCount: wordCount,
    deltaPreview: deltaText.trim().slice(0, 120)
  };
};

const safeChat = async (systemPrompt, userPrompt, fallback) => {
  if (!client) {
    return fallback;
  }

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.5,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    });

    const text = response.choices?.[0]?.message?.content || "";
    return extractJson(text);
  } catch {
    return fallback;
  }
};

export const generateQuestion = async ({ domain, difficulty, experience, askedQuestions = [] }) => {
  const fallback = {
    question: `Explain one important ${domain} concept suitable for a ${experience} candidate at ${difficulty} difficulty.`,
    focusAreas: [domain]
  };

  return safeChat(
    QUESTION_PROMPT,
    JSON.stringify({ domain, difficulty, experience, askedQuestions }),
    fallback
  );
};

export const generateRealtimeFeedback = async ({
  question,
  partialAnswer,
  deltaText = "",
  domain,
  stage = "deep"
}) => {
  const heuristic = buildHeuristicRealtimeInsights({
    question,
    partialAnswer,
    deltaText,
    domain,
    stage
  });

  const fallback = {
    ...heuristic,
    analysisStage: stage === "deep" ? "deep" : "fast"
  };

  return safeChat(
    REALTIME_FEEDBACK_PROMPT,
    JSON.stringify({ question, partialAnswer, deltaText, domain, stage, baseline: heuristic }),
    fallback
  );
};

export const generateAnswerFeedback = async ({ question, answer, domain, difficulty, experience }) => {
  const fallback = {
    score: Math.min(10, Math.max(1, Math.round(answer.length / 40))),
    strengths: ["Attempted answer with relevant context"],
    weaknesses: ["Could include stronger structure and specifics"],
    idealAnswer: `A strong ${domain} answer at ${difficulty} level should include concise definitions, implementation detail, trade-offs, and practical examples.`,
    communicationScore: 6
  };

  return safeChat(
    FEEDBACK_PROMPT,
    JSON.stringify({ question, answer, domain, difficulty, experience }),
    fallback
  );
};

export const generateFollowUpQuestion = async ({
  domain,
  difficulty,
  experience,
  question,
  answer,
  score,
  askedQuestions
}) => {
  const fallback = {
    question: `Follow-up: can you go deeper on a real-world ${domain} scenario related to your previous answer?`,
    nextDifficulty: score >= 8 ? "Hard" : score <= 4 ? "Easy" : difficulty
  };

  return safeChat(
    FOLLOWUP_PROMPT,
    JSON.stringify({
      domain,
      difficulty,
      experience,
      previousQuestion: question,
      previousAnswer: answer,
      score,
      askedQuestions
    }),
    fallback
  );
};
