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

export const generateRealtimeFeedback = async ({ question, partialAnswer, domain }) => {
  const fallback = {
    liveScore: Math.min(10, Math.max(1, Math.round(partialAnswer.length / 25))),
    detectedKeywords: [],
    missingKeywords: ["Add concrete examples", "Mention trade-offs"],
    suggestions: ["Structure answer into definition, approach, and example"]
  };

  return safeChat(
    REALTIME_FEEDBACK_PROMPT,
    JSON.stringify({ question, partialAnswer, domain }),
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
