import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

// Book 3, Chapter 2 — User Collection
// { _id, name, email (unique, indexed), passwordHash, branch, graduationYear,
//   college, verificationLevel, reputation,
//   bookmarks: { companies:[], experiences:[], resources:[] },
//   preferences: { notifications: {...} }, createdAt, lastLoginAt }

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Please provide a password'],
      select: false, // Don't include in queries by default
    },
    college: {
      type: String,
      required: [true, 'Please provide college name'],
      enum: ['SKIT', 'JECRC', 'MNIT', 'NIT', 'IIT'], // Expandable
      default: 'SKIT',
    },
    branch: {
      type: String,
      enum: ['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT'],
    },
    graduationYear: {
      type: Number,
      min: 2020,
      max: 2050,
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
    },
    verificationLevel: {
      type: String,
      enum: ['UNVERIFIED', 'VERIFIED_STUDENT', 'PLACED_STUDENT', 'MODERATOR_VERIFIED'],
      default: 'UNVERIFIED',
    },
    reputation: {
      type: Number,
      default: 0,
      min: 0,
    },
    bookmarks: {
      companies: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Company',
        },
      ],
      experiences: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'InterviewExperience',
        },
      ],
      resources: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Resource',
        },
      ],
    },
    preferences: {
      notifications: {
        deadlines: { type: Boolean, default: true },
        community: { type: Boolean, default: true },
        content: { type: Boolean, default: true },
        account: { type: Boolean, default: true },
        system: { type: Boolean, default: true },
      },
      channels: {
        inApp: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
        email: { type: Boolean, default: false },
      },
      doNotDisturb: {
        enabled: { type: Boolean, default: false },
        startTime: String, // HH:MM format
        endTime: String, // HH:MM format
      },
    },
    role: {
      type: String,
      enum: ['STUDENT', 'ALUMNI', 'ADMIN'],
      default: 'STUDENT',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    lastLoginAt: {
      type: Date,
    },
    lastProfileUpdateAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for email (unique)
userSchema.index({ email: 1 }, { unique: true });

// Index for branch + graduation year (for recommendations)
userSchema.index({ branch: 1, graduationYear: 1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();

  try {
    const salt = await bcryptjs.genSalt(10);
    this.passwordHash = await bcryptjs.hash(this.passwordHash, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcryptjs.compare(enteredPassword, this.passwordHash);
};

// Method to get public profile (without sensitive data)
userSchema.methods.getPublicProfile = function () {
  const user = this.toObject();
  delete user.passwordHash;
  delete user.preferences;
  return user;
};

const User = mongoose.model('User', userSchema);

export default User;
