import mongoose from 'mongoose';

// Book 3, Chapter 2 — PlacementDrive Collection
// { _id, companyId (indexed), role, type, eligibility,
//   package, registrationDeadline (indexed), status, createdAt }

const placementDriveSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    role: {
      type: String,
      required: true,
      // e.g. "Software Engineer", "Product Manager", "Data Analyst"
    },
    type: {
      type: String,
      enum: ['INTERNSHIP', 'FULL_TIME', 'INTERN_PPO'],
      required: true,
    },
    eligibility: {
      minCGPA: {
        type: Number,
        min: 0,
        max: 10,
      },
      allowedBranches: [
        {
          type: String,
          enum: ['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT'],
        },
      ],
      allowedGraduationYears: [Number],
      allowedColleges: [String],
      otherCriteria: String,
    },
    package: {
      baseSalary: Number, // in LPA
      bonus: Number,
      totalLPA: Number,
      internshipStipend: Number, // for internships
      currency: {
        type: String,
        default: 'INR',
      },
    },
    registrationDeadline: {
      type: Date,
      required: true,
      index: true, // Indexed for sorting by nearest deadline
    },
    onboardingDate: Date,
    duration: {
      type: String, // e.g. "6 months", "12 months"
    },
    location: {
      type: String,
      enum: ['ONSITE', 'HYBRID', 'REMOTE'],
    },
    hiringCycle: String, // e.g. "2024-2025"
    openPositions: Number,
    applicationLink: String,
    status: {
      type: String,
      enum: ['REGISTRATION_OPEN', 'REGISTRATION_CLOSED', 'COMPLETED', 'CANCELLED'],
      default: 'REGISTRATION_OPEN',
    },
    rounds: [
      {
        name: String, // e.g. "Online Assessment", "Technical Interview 1"
        duration: String,
        difficulty: {
          type: String,
          enum: ['EASY', 'MEDIUM', 'HARD'],
        },
        topics: [String],
      },
    ],
    registeredStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    selectedStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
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

// Index for companyId
placementDriveSchema.index({ companyId: 1 });

// Index for registrationDeadline (for sorting by nearest deadline)
placementDriveSchema.index({ registrationDeadline: 1 });

// Index for status
placementDriveSchema.index({ status: 1 });

const PlacementDrive = mongoose.model('PlacementDrive', placementDriveSchema);

export default PlacementDrive;
