import express from "express";
import {
  getHistory,
  getReport,
  realtimeFeedback,
  startInterview,
  submitAnswer
} from "../controllers/interviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/start", protect, startInterview);
router.post("/realtime", protect, realtimeFeedback);
router.post("/answer", protect, submitAnswer);
router.get("/report/:id", protect, getReport);
router.get("/history", protect, getHistory);

export default router;
