import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const promptsDir = path.join(__dirname, "../../ai/prompts");

const loadPrompt = (fileName) => {
  const filePath = path.join(promptsDir, fileName);
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
};

export const QUESTION_PROMPT = loadPrompt("questionPrompt.txt");
export const FEEDBACK_PROMPT = loadPrompt("feedbackPrompt.txt");
export const FOLLOWUP_PROMPT = loadPrompt("followupPrompt.txt");
export const REALTIME_FEEDBACK_PROMPT = loadPrompt("realtimeFeedbackPrompt.txt");
