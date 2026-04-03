import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    score: Number,
    strengths: [String],
    weaknesses: [String],
    idealAnswer: String,
    communicationScore: Number,
    liveInsights: {
      analysisStage: String,
      liveScore: Number,
      dimensions: {
        technicalAccuracy: Number,
        conceptCoverage: Number,
        answerStructure: Number,
        communicationClarity: Number
      },
      missingKeywords: [String],
      suggestions: [String],
      detectedKeywords: [String],
      coachingMove: String,
      partialWordCount: Number,
      deltaPreview: String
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
      enum: [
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
        "DSA",
        "Web Dev",
        "Core CS",
        "HR"
      ],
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
      enum: ["scheduled", "active", "completed"],
      default: "active"
    },
    scheduledFor: Date,
    startedAt: Date,
    timeWindowMinutes: {
      type: Number,
      default: 20,
      min: 5,
      max: 120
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
