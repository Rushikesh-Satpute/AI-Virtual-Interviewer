import express from "express";
import {
  getHistory,
  getReport,
  getSessionState,
  launchInterview,
  realtimeFeedback,
  startInterview,
  submitAnswer
} from "../controllers/interviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/start", protect, startInterview);
router.post("/launch/:id", protect, launchInterview);
router.post("/realtime", protect, realtimeFeedback);
router.post("/answer", protect, submitAnswer);
router.get("/session/:id", protect, getSessionState);
router.get("/report/:id", protect, getReport);
router.get("/history", protect, getHistory);

export default router;
