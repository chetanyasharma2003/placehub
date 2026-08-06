import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import config from '../config/env.js';

class AuthService {
  generateTokens(userId) {
    const accessToken = jwt.sign({ userId }, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRY,
    });

    const refreshToken = jwt.sign({ userId }, config.REFRESH_TOKEN_SECRET, {
      expiresIn: config.REFRESH_TOKEN_EXPIRY,
    });

    return { accessToken, refreshToken };
  }

  async signup(userData) {
    const { name, email, password, branch, graduationYear, college } = userData;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Create new user
    const user = new User({
      name,
      email,
      passwordHash: password,
      branch,
      graduationYear,
      college,
      role: 'STUDENT',
    });

    await user.save();

    const { accessToken, refreshToken } = this.generateTokens(user._id);

    return {
      user: user.getPublicProfile(),
      accessToken,
      refreshToken,
    };
  }

  async login(email, password) {
    // Find user and include password
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user || !(await user.comparePassword(password))) {
      throw new Error('Invalid email or password');
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    const { accessToken, refreshToken } = this.generateTokens(user._id);

    return {
      user: user.getPublicProfile(),
      accessToken,
      refreshToken,
    };
  }

  async refreshAccessToken(refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, config.REFRESH_TOKEN_SECRET);
      const user = await User.findById(decoded.userId);

      if (!user) {
        throw new Error('User not found');
      }

      const { accessToken, refreshToken: newRefreshToken } = this.generateTokens(user._id);

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, config.JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  async getUserById(userId) {
    return await User.findById(userId).select('-passwordHash');
  }

  async updateUserProfile(userId, updates) {
    const allowedUpdates = ['name', 'branch', 'graduationYear', 'cgpa'];
    const updateData = {};

    allowedUpdates.forEach((field) => {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field];
      }
    });

    updateData.lastProfileUpdateAt = new Date();

    const user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
    }).select('-passwordHash');

    return user;
  }
}

export default new AuthService();
