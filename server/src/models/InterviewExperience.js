import mongoose from 'mongoose';

// Book 3, Chapter 2 — InterviewExperience Collection
// { _id, companyId (indexed), authorId (indexed), role, year,
//   outcome, difficulty, overallRating, rounds:[ref], verificationLevel,
//   qualityScore (indexed), helpfulVotes, views, status, createdAt, updatedAt }

const interviewExperienceSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: {
      type: String,
      required: true,
      // e.g. "Software Engineer", "Product Manager"
    },
    year: {
      type: Number,
      required: true,
    },
    hiringType: {
      type: String,
      enum: ['INTERNSHIP', 'FULL_TIME', 'INTERN_PPO'],
      required: true,
    },
    outcome: {
      type: String,
      enum: ['SELECTED', 'REJECTED', 'WAITING'],
      required: true,
    },
    difficulty: {
      type: Number,
      min: 1,
      max: 5,
    },
    overallRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    roundCount: Number,
    interviewDuration: String, // e.g. "2.5 hours"
    rounds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'InterviewRound',
      },
    ],
    ctc: Number, // in LPA
    internshipStipend: Number,
    verificationLevel: {
      type: String,
      enum: ['UNVERIFIED', 'VERIFIED_STUDENT', 'PLACED_STUDENT', 'MODERATOR_VERIFIED'],
      default: 'UNVERIFIED',
    },
    qualityScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
      index: true,
      // Factors: completeness, detail, formatting, community votes, verification, moderator review
    },
    helpfulVotes: {
      helpful: {
        type: Number,
        default: 0,
      },
      notHelpful: {
        type: Number,
        default: 0,
      },
      appreciated: {
        type: Number,
        default: 0,
      },
      usefulTip: {
        type: Number,
        default: 0,
      },
    },
    views: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'PUBLISHED', 'REJECTED'],
      default: 'DRAFT',
    },
    rejectionReason: String, // If status is REJECTED
    versions: [
      {
        version: Number,
        createdAt: Date,
        changes: String,
      },
    ],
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

// Indexes
interviewExperienceSchema.index({ companyId: 1 });
interviewExperienceSchema.index({ authorId: 1 });
interviewExperienceSchema.index({ qualityScore: -1 }); // For ranking
interviewExperienceSchema.index({ status: 1 });
interviewExperienceSchema.index({ createdAt: -1 }); // For recent-first sorting

const InterviewExperience = mongoose.model('InterviewExperience', interviewExperienceSchema);

export default InterviewExperience;
