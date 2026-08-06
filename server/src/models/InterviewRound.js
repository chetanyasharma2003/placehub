import mongoose from 'mongoose';

// Book 3, Chapter 2 — InterviewRound Collection
// { _id, experienceId (indexed), type, order, duration, difficulty,
//   codingQuestions:[{title,difficulty,topic,solved}],
//   technicalQuestions:[{question,topic,confidence}], hrQuestions:[], mistakes, tips }

const interviewRoundSchema = new mongoose.Schema(
  {
    experienceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewExperience',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'ONLINE_ASSESSMENT',
        'TECHNICAL_INTERVIEW',
        'SYSTEM_DESIGN',
        'MANAGERIAL',
        'HR',
        'GROUP_DISCUSSION',
      ],
      required: true,
    },
    order: {
      type: Number,
      required: true,
      // 1 for first round, 2 for second, etc.
    },
    duration: String, // e.g. "90 minutes", "1 hour"
    difficulty: {
      type: String,
      enum: ['EASY', 'MEDIUM', 'HARD'],
    },
    codingQuestions: [
      {
        title: String,
        description: String,
        difficulty: {
          type: String,
          enum: ['EASY', 'MEDIUM', 'HARD'],
        },
        topic: String, // e.g. "Arrays", "Trees", "Graphs"
        solved: Boolean,
        platform: String, // e.g. "LeetCode", "Custom OA"
        link: String,
      },
    ],
    technicalQuestions: [
      {
        question: String,
        topic: String, // e.g. "Operating Systems", "DBMS", "CN"
        answer: String,
        confidence: {
          type: String,
          enum: ['HIGH', 'MEDIUM', 'LOW'],
        },
      },
    ],
    hrQuestions: [
      {
        question: String,
        answer: String,
      },
    ],
    discussionTopics: [String], // For group discussion rounds
    mistakes: [
      {
        description: String,
        impact: {
          type: String,
          enum: ['HIGH', 'MEDIUM', 'LOW'],
        },
      },
    ],
    tips: [
      {
        tip: String,
        category: String, // e.g. "Preparation", "During Interview", "After Interview"
      },
    ],
    feedback: String, // Overall feedback from interviewer if available
    result: {
      type: String,
      enum: ['PASSED', 'FAILED', 'PENDING'],
    },
    interviewerInfo: {
      name: String,
      role: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for experienceId (to fetch all rounds for an experience)
interviewRoundSchema.index({ experienceId: 1 });

// Index for topic-frequency analytics (Book 2, 7.12)
interviewRoundSchema.index({ 'technicalQuestions.topic': 1 });
interviewRoundSchema.index({ 'codingQuestions.topic': 1 });

const InterviewRound = mongoose.model('InterviewRound', interviewRoundSchema);

export default InterviewRound;
