import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { InterviewExperience, User, Company, PlacementDrive } from '../models/index.js';

const router = express.Router();

// Middleware to check admin role
const checkAdmin = (req, res, next) => {
  // In production, verify user role from database
  if (req.userRole !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Admin access required' },
    });
  }
  next();
};

// GET /api/v1/admin/experiences (pending for moderation)
router.get(
  '/experiences',
  authenticateToken,
  checkAdmin,
  asyncHandler(async (req, res) => {
    const { status = 'SUBMITTED', page = 1, limit = 20 } = req.query;

    const experiences = await InterviewExperience.find({ status })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('authorId', 'name email verificationLevel')
      .populate('companyId', 'name industry')
      .populate('rounds')
      .lean();

    const total = await InterviewExperience.countDocuments({ status });

    return res.status(200).json({
      success: true,
      data: experiences,
      meta: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    });
  })
);

// POST /api/v1/admin/experiences/:id/approve
router.post(
  '/experiences/:id/approve',
  authenticateToken,
  checkAdmin,
  asyncHandler(async (req, res) => {
    const experience = await InterviewExperience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Experience not found' },
      });
    }

    experience.status = 'PUBLISHED';
    // Calculate quality score based on completeness
    const qualityScore = calculateQualityScore(experience);
    experience.qualityScore = qualityScore;
    await experience.save();

    return res.status(200).json({
      success: true,
      data: { experience, message: 'Experience approved and published' },
    });
  })
);

// POST /api/v1/admin/experiences/:id/reject
router.post(
  '/experiences/:id/reject',
  authenticateToken,
  checkAdmin,
  asyncHandler(async (req, res) => {
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Rejection reason required' },
      });
    }

    const experience = await InterviewExperience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Experience not found' },
      });
    }

    experience.status = 'REJECTED';
    experience.rejectionReason = reason;
    await experience.save();

    return res.status(200).json({
      success: true,
      data: { experience, message: 'Experience rejected' },
    });
  })
);

// GET /api/v1/admin/analytics
router.get(
  '/analytics',
  authenticateToken,
  checkAdmin,
  asyncHandler(async (req, res) => {
    const totalUsers = await User.countDocuments();
    const totalExperiences = await InterviewExperience.countDocuments({ status: 'PUBLISHED' });
    const totalCompanies = await Company.countDocuments();
    const pendingModeration = await InterviewExperience.countDocuments({ status: 'SUBMITTED' });

    // Users by branch
    const usersByBranch = await User.aggregate([
      { $group: { _id: '$branch', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Experiences by company
    const experiencesByCompany = await InterviewExperience.aggregate([
      { $match: { status: 'PUBLISHED' } },
      { $group: { _id: '$companyId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' } },
    ]);

    // Selection rate by outcome
    const selectionStats = await InterviewExperience.aggregate([
      { $match: { status: 'PUBLISHED' } },
      {
        $group: {
          _id: '$outcome',
          count: { $sum: 1 },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalUsers,
          totalExperiences,
          totalCompanies,
          pendingModeration,
        },
        usersByBranch,
        experiencesByCompany: experiencesByCompany.map((item) => ({
          company: item.company[0]?.name || 'Unknown',
          count: item.count,
        })),
        selectionStats,
      },
    });
  })
);

// GET /api/v1/admin/users
router.get(
  '/users',
  authenticateToken,
  checkAdmin,
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;

    const users = await User.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await User.countDocuments();

    return res.status(200).json({
      success: true,
      data: users,
      meta: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    });
  })
);

// PATCH /api/v1/admin/users/:id/verify
router.patch(
  '/users/:id/verify',
  authenticateToken,
  checkAdmin,
  asyncHandler(async (req, res) => {
    const { verificationLevel } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { verificationLevel },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found' },
      });
    }

    return res.status(200).json({
      success: true,
      data: { user },
    });
  })
);

function calculateQualityScore(experience) {
  let score = 0;

  // Completeness (40 points)
  if (experience.rounds?.length > 0) score += 20;
  if (experience.difficulty && experience.overallRating) score += 20;

  // Verification (20 points)
  if (experience.verificationLevel === 'PLACED_STUDENT') score += 20;
  else if (experience.verificationLevel === 'VERIFIED_STUDENT') score += 10;

  // Recency (10 points)
  const daysOld = (Date.now() - experience.createdAt) / (1000 * 60 * 60 * 24);
  if (daysOld < 7) score += 10;
  else if (daysOld < 30) score += 5;

  // Detail (30 points)
  const hasRounds = experience.rounds?.length > 0;
  const hasTopics = experience.rounds?.some((r) => r.codingQuestions?.length > 0 || r.technicalQuestions?.length > 0);
  const hasTips = experience.tips?.length > 0;
  const hasMistakes = experience.mistakes?.length > 0;

  if (hasRounds) score += 10;
  if (hasTopics) score += 10;
  if (hasTips && hasMistakes) score += 10;

  return Math.min(100, Math.round(score));
}

export default router;
