import express from 'express';
import searchService from '../services/searchService.js';
import { searchLimiter } from '../middleware/rateLimiter.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// GET /api/v1/search
router.get(
  '/',
  searchLimiter,
  asyncHandler(async (req, res) => {
    const { q, limit } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Query must be at least 2 characters' },
      });
    }

    const results = await searchService.searchAll(q, { limit });

    return res.status(200).json({
      success: true,
      data: results,
    });
  })
);

// GET /api/v1/search/companies
router.get(
  '/companies',
  searchLimiter,
  asyncHandler(async (req, res) => {
    const { q, limit } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Query required' },
      });
    }

    const companies = await searchService.searchCompanies(q, { limit });

    return res.status(200).json({
      success: true,
      data: { companies },
    });
  })
);

// GET /api/v1/search/experiences
router.get(
  '/experiences',
  searchLimiter,
  asyncHandler(async (req, res) => {
    const { q, limit } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Query required' },
      });
    }

    const experiences = await searchService.searchExperiences(q, { limit });

    return res.status(200).json({
      success: true,
      data: { experiences },
    });
  })
);

// GET /api/v1/search/suggestions
router.get(
  '/suggestions',
  searchLimiter,
  asyncHandler(async (req, res) => {
    const { q, limit } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Query required' },
      });
    }

    const suggestions = await searchService.getSearchSuggestions(q, limit);

    return res.status(200).json({
      success: true,
      data: { suggestions },
    });
  })
);

export default router;
