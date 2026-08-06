import mongoose from 'mongoose';

// Book 3, Chapter 2 — Resource Collection
// { _id, companyId, topic, title, type, url, uploadedBy, downloadCount, rating }

const resourceSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    topic: String, // e.g. "Arrays", "System Design"
    title: {
      type: String,
      required: true,
      maxlength: 200,
    },
    description: {
      type: String,
      maxlength: 1000,
    },
    type: {
      type: String,
      enum: ['SHEET', 'NOTES', 'TEMPLATE', 'VIDEO', 'ARTICLE', 'REPO', 'PROBLEM_SET', 'OTHER'],
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    fileType: String, // e.g. "pdf", "xlsx", "docx", "md"
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
    rating: {
      average: {
        type: Number,
        min: 0,
        max: 5,
        default: 0,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    tags: [String], // e.g. ["DSA", "Amazon", "LeetCode"]
    difficulty: {
      type: String,
      enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isOfficial: {
      type: Boolean,
      default: false,
      // Official resources from company careers page, etc.
    },
    relevance: {
      type: Number,
      min: 0,
      max: 100,
      // Calculated based on how often it's used in interview experiences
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

// Indexes
resourceSchema.index({ companyId: 1 });
resourceSchema.index({ type: 1 });
resourceSchema.index({ topic: 1 });
resourceSchema.index({ downloadCount: -1 }); // For "most popular" sorting
resourceSchema.index({ rating: -1 }); // For "highest rated" sorting
resourceSchema.index({ createdAt: -1 }); // For "newest" sorting

const Resource = mongoose.model('Resource', resourceSchema);

export default Resource;
