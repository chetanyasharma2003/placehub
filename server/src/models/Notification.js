import mongoose from 'mongoose';

// Book 3, Chapter 2 — Notification Collection
// { _id, userId (indexed), type, priority, message, deepLink,
//   read (indexed), createdAt (indexed) }

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'DEADLINE_REMINDER', // Upcoming registration deadline
        'EXPERIENCE_APPROVED', // Their submitted experience was approved
        'COMMENT_REPLY', // Someone replied to their comment
        'MENTION', // Someone mentioned them
        'UPVOTE_MILESTONE', // Reached 100 upvotes
        'NEW_EXPERIENCE', // New experience for bookmarked company
        'NEW_RESOURCE', // New resource for followed topic
        'VERIFICATION_CHANGED', // Verification status changed
        'SECURITY_ALERT', // Login from new device, etc.
        'ADMIN_ANNOUNCEMENT', // System announcement
      ],
      required: true,
    },
    priority: {
      type: String,
      enum: ['CRITICAL', 'IMPORTANT', 'INFORMATIONAL'],
      default: 'INFORMATIONAL',
    },
    message: {
      type: String,
      required: true,
      maxlength: 500,
    },
    longMessage: String, // Full message for in-app display
    deepLink: {
      type: String,
      // e.g. "/companies/amazon/experiences/123#comment-456"
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: Date,
    deliveryChannels: {
      inApp: {
        type: Boolean,
        default: true,
      },
      push: {
        type: Boolean,
        default: false,
      },
      email: {
        type: Boolean,
        default: false,
      },
      sms: {
        type: Boolean,
        default: false,
      },
    },
    deliveryStatus: {
      inApp: {
        type: String,
        enum: ['PENDING', 'DELIVERED', 'FAILED'],
        default: 'DELIVERED',
      },
      push: {
        type: String,
        enum: ['PENDING', 'DELIVERED', 'FAILED'],
      },
      email: {
        type: String,
        enum: ['PENDING', 'DELIVERED', 'FAILED'],
      },
    },
    relatedEntity: {
      // Link to the entity that triggered this notification
      entityType: String, // e.g. "Company", "InterviewExperience", "Comment"
      entityId: mongoose.Schema.Types.ObjectId,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    expiresAt: Date, // For auto-cleanup of old notifications
  },
  {
    timestamps: true,
  }
);

// Compound index for userId + read + createdAt
// Serves the notification center's unread-first, most-recent-first query
notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

// Index for createdAt (for cleanup queries)
notificationSchema.index({ createdAt: -1 }, { expireAfterSeconds: 2592000 }); // 30 days TTL

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
