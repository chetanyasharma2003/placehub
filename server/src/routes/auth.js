import express from 'express';
import authService from '../services/authService.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateSignup, validateLogin } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// POST /api/v1/auth/signup
router.post(
  '/signup',
  authLimiter,
  validateSignup,
  asyncHandler(async (req, res) => {
    try {
      const result = await authService.signup(req.body);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      return res.status(201).json({
        success: true,
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'SIGNUP_ERROR',
          message: error.message,
        },
      });
    }
  })
);

// POST /api/v1/auth/login
router.post(
  '/login',
  authLimiter,
  validateLogin,
  asyncHandler(async (req, res) => {
    try {
      const result = await authService.login(req.body.email, req.body.password);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        success: true,
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'LOGIN_ERROR',
          message: error.message,
        },
      });
    }
  })
);

// POST /api/v1/auth/refresh
router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'NO_REFRESH_TOKEN',
          message: 'Refresh token not found',
        },
      });
    }

    try {
      const result = await authService.refreshAccessToken(refreshToken);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        success: true,
        data: {
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'REFRESH_ERROR',
          message: error.message,
        },
      });
    }
  })
);

// GET /api/v1/auth/me
router.get(
  '/me',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const user = await authService.getUserById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User not found',
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: { user },
    });
  })
);

// PATCH /api/v1/auth/profile
router.patch(
  '/profile',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const user = await authService.updateUserProfile(req.userId, req.body);

    return res.status(200).json({
      success: true,
      data: { user },
    });
  })
);

// POST /api/v1/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('refreshToken');

  return res.status(200).json({
    success: true,
    data: { message: 'Logged out successfully' },
  });
});

export default router;
