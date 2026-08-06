import mongoose from 'mongoose';

// Book 3, Chapter 2 — Company Collection
// { _id, name (indexed), slug (unique, indexed), aliases:[], industry,
//   logoUrl, description, foundedYear, headquarters, employeeCount, technologies:[],
//   hiringStatus, stats: { avgPackage, highestPackage, yearWiseHiring:[] }, updatedAt }

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      unique: true,
      index: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      // Generated from name, e.g. "Microsoft" -> "microsoft"
    },
    aliases: [
      {
        type: String,
        lowercase: true,
        // e.g. "Infy" -> Infosys, "MSFT" -> Microsoft
      },
    ],
    description: {
      type: String,
      maxlength: 2000,
    },
    industry: {
      type: String,
      enum: [
        'Technology',
        'Finance',
        'Healthcare',
        'Consulting',
        'Retail',
        'E-commerce',
        'Startups',
        'Other',
      ],
    },
    foundedYear: {
      type: Number,
      min: 1800,
      max: new Date().getFullYear(),
    },
    headquarters: {
      type: String,
    },
    employeeCount: {
      type: String,
      enum: ['<50', '50-100', '100-500', '500-1000', '1000-5000', '5000-10000', '10000+'],
    },
    website: {
      type: String,
    },
    logoUrl: {
      type: String,
    },
    technologies: [String], // e.g. ["Java", "Python", "React", "AWS"]
    hiringStatus: {
      type: String,
      enum: ['OPEN', 'CLOSED', 'UPCOMING', 'UNKNOWN'],
      default: 'UNKNOWN',
    },
    stats: {
      avgPackage: {
        type: Number, // in LPA
        default: 0,
      },
      highestPackage: {
        type: Number, // in LPA
        default: 0,
      },
      yearWiseHiring: [
        {
          year: Number,
          studentCount: Number,
          avgPackage: Number,
          highestPackage: Number,
        },
      ],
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

// Index for name (for search)
companySchema.index({ name: 1 });

// Index for slug (for URL-friendly lookups)
companySchema.index({ slug: 1 }, { unique: true });

// Generate slug from name before saving
companySchema.pre('save', function (next) {
  if (!this.isModified('name')) return next();
  this.slug = this.name.toLowerCase().replace(/\s+/g, '-');
  next();
});

const Company = mongoose.model('Company', companySchema);

export default Company;
