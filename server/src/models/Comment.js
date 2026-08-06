import mongoose from 'mongoose';

// Book 3, Chapter 2 — Comment Collection
// { _id, experienceId (indexed), authorId, parentCommentId, text,
//   editHistory:[], createdAt }

const commentSchema = new mongoose.Schema(
  {
    experienceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewExperience',
      required: true,
      index: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    parentCommentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
      // For threaded replies; null if this is a top-level comment
    },
    text: {
      type: String,
      required: true,
      maxlength: 5000,
    },
    mentions: [
      {
        userId: mongoose.Schema.Types.ObjectId,
        username: String,
      },
    ],
    editHistory: [
      {
        editedAt: Date,
        previousText: String,
      },
    ],
    isPinned: {
      type: Boolean,
      default: false,
    },
    isModerated: {
      type: Boolean,
      default: false,
    },
    helpfulVotes: {
      type: Number,
      default: 0,
    },
    reports: [
      {
        reportedBy: mongoose.Schema.Types.ObjectId,
        reason: String, // e.g. "spam", "abusive", "off-topic"
        reportedAt: Date,
      },
    ],
    status: {
      type: String,
      enum: ['VISIBLE', 'HIDDEN', 'DELETED'],
      default: 'VISIBLE',
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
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

// Index for experienceId
commentSchema.index({ experienceId: 1 });

// Index for parentCommentId (to fetch threaded replies)
commentSchema.index({ parentCommentId: 1 });

// Index for createdAt (for sorting comments by newest/oldest)
commentSchema.index({ createdAt: -1 });

const Comment = mongoose.model('Comment', commentSchema);

export default Comment;
