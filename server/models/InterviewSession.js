import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    score: Number,
    strengths: [String],
    weaknesses: [String],
    idealAnswer: String,
    communicationScore: Number,
    liveInsights: {
      liveScore: Number,
      missingKeywords: [String],
      suggestions: [String],
      detectedKeywords: [String]
    }
  },
  { _id: false }
);

const turnSchema = new mongoose.Schema(
  {
    question: String,
    answer: String,
    feedback: feedbackSchema,
    askedAt: {
      type: Date,
      default: Date.now
    },
    answeredAt: Date
  },
  { _id: false }
);

const interviewSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    domain: {
      type: String,
      enum: ["DSA", "Web Dev", "Core CS", "HR"],
      required: true
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true
    },
    experience: {
      type: String,
      enum: ["Fresher", "1-2 yrs", "3+ yrs"],
      required: true
    },
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active"
    },
    questionPool: [String],
    turns: [turnSchema],
    overallScore: {
      type: Number,
      default: 0
    },
    communicationScore: {
      type: Number,
      default: 0
    },
    confidenceScore: {
      type: Number,
      default: 0
    },
    suggestions: [String],
    domainAnalysis: {
      strengths: [String],
      gaps: [String]
    }
  },
  {
    timestamps: true
  }
);

const InterviewSession = mongoose.model("InterviewSession", interviewSessionSchema);
export default InterviewSession;
