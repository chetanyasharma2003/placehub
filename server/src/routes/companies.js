import express from 'express';
import companiesService from '../services/companiesService.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// GET /api/v1/companies
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, search, industry, hiringStatus, sort } = req.query;

    const result = await companiesService.getAllCompanies({
      page,
      limit,
      search,
      industry,
      hiringStatus,
      sort,
    });

    return res.status(200).json({
      success: true,
      data: result.data,
      meta: result.pagination,
    });
  })
);

// GET /api/v1/companies/:id
router.get(
  '/:id',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const company = await companiesService.getCompanyById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COMPANY_NOT_FOUND',
          message: 'Company not found',
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: { company },
    });
  })
);

// GET /api/v1/companies/slug/:slug
router.get(
  '/slug/:slug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const company = await companiesService.getCompanyBySlug(req.params.slug);

    if (!company) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COMPANY_NOT_FOUND',
          message: 'Company not found',
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: { company },
    });
  })
);

// GET /api/v1/companies/:id/drives
router.get(
  '/:id/drives',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { page, limit } = req.query;

    const result = await companiesService.getCompanyDrives(req.params.id, { page, limit });

    return res.status(200).json({
      success: true,
      data: result.data,
      meta: result.pagination,
    });
  })
);

// GET /api/v1/companies/:id/statistics
router.get(
  '/:id/statistics',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const stats = await companiesService.getCompanyStatistics(req.params.id);

    return res.status(200).json({
      success: true,
      data: { stats },
    });
  })
);

// GET /api/v1/companies/search/suggestions (for autocomplete)
router.get(
  '/search/suggestions',
  asyncHandler(async (req, res) => {
    const { q, limit } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Query parameter required',
        },
      });
    }

    const suggestions = await companiesService.searchCompanies(q, limit);

    return res.status(200).json({
      success: true,
      data: { suggestions },
    });
  })
);

// GET /api/v1/companies/upcoming-drives
router.get(
  '/upcoming/drives',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, branch, graduationYear, cgpa } = req.query;

    const result = await companiesService.getUpcomingDrives({
      page,
      limit,
      branch,
      graduationYear: graduationYear ? parseInt(graduationYear) : null,
      cgpa: cgpa ? parseFloat(cgpa) : null,
    });

    return res.status(200).json({
      success: true,
      data: result.data,
      meta: result.pagination,
    });
  })
);

// POST /api/v1/companies (Admin only - for now)
router.post(
  '/',
  authenticateToken,
  asyncHandler(async (req, res) => {
    // TODO: Add admin role check
    const company = await companiesService.createCompany(req.body);

    return res.status(201).json({
      success: true,
      data: { company },
    });
  })
);

// PATCH /api/v1/companies/:id (Admin only)
router.patch(
  '/:id',
  authenticateToken,
  asyncHandler(async (req, res) => {
    // TODO: Add admin role check
    const company = await companiesService.updateCompany(req.params.id, req.body);

    if (!company) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'COMPANY_NOT_FOUND',
          message: 'Company not found',
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: { company },
    });
  })
);

// DELETE /api/v1/companies/:id (Admin only)
router.delete(
  '/:id',
  authenticateToken,
  asyncHandler(async (req, res) => {
    // TODO: Add admin role check
    await companiesService.deleteCompany(req.params.id);

    return res.status(200).json({
      success: true,
      data: { message: 'Company deleted' },
    });
  })
);

export default router;
