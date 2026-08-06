import express from 'express';
import experienceService from '../services/experienceService.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// GET /api/v1/experiences
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit, companyId, role, year, difficulty } = req.query;

    const result = await experienceService.getExperiences({
      page,
      limit,
      companyId,
      role,
      year: year ? parseInt(year) : null,
      difficulty,
    });

    return res.status(200).json({
      success: true,
      data: result.data,
      meta: result.pagination,
    });
  })
);

// GET /api/v1/experiences/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const experience = await experienceService.getExperienceById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Experience not found' },
      });
    }

    // Increment views
    await experienceService.updateExperience(req.params.id, experience.authorId, { $inc: { views: 1 } });

    return res.status(200).json({
      success: true,
      data: { experience },
    });
  })
);

// POST /api/v1/experiences (Create draft)
router.post(
  '/',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const experience = await experienceService.createExperience(req.userId, req.body);

    return res.status(201).json({
      success: true,
      data: { experience },
    });
  })
);

// PATCH /api/v1/experiences/:id (Update draft)
router.patch(
  '/:id',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const experience = await experienceService.updateExperience(req.params.id, req.userId, req.body);

    return res.status(200).json({
      success: true,
      data: { experience },
    });
  })
);

// POST /api/v1/experiences/:id/submit
router.post(
  '/:id/submit',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const experience = await experienceService.submitExperience(req.params.id, req.userId);

    return res.status(200).json({
      success: true,
      data: { experience },
    });
  })
);

// POST /api/v1/experiences/:id/vote
router.post(
  '/:id/vote',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { voteType } = req.body; // helpful, notHelpful, appreciated, usefulTip

    if (!['helpful', 'notHelpful', 'appreciated', 'usefulTip'].includes(voteType)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_VOTE_TYPE', message: 'Invalid vote type' },
      });
    }

    const experience = await experienceService.voteOnExperience(req.params.id, voteType);

    return res.status(200).json({
      success: true,
      data: { experience },
    });
  })
);

// GET /api/v1/experiences/:id/comments
router.get(
  '/:id/comments',
  asyncHandler(async (req, res) => {
    const { page, limit } = req.query;

    const result = await experienceService.getComments(req.params.id, { page, limit });

    return res.status(200).json({
      success: true,
      data: result.data,
      meta: result.pagination,
    });
  })
);

// POST /api/v1/experiences/:id/comments
router.post(
  '/:id/comments',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Comment text required' },
      });
    }

    const comment = await experienceService.addComment(req.params.id, req.userId, text);

    return res.status(201).json({
      success: true,
      data: { comment },
    });
  })
);

export default router;
