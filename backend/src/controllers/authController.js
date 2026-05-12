const { validationResult } = require('express-validator');
const authService = require('../services/authService');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const authController = {
  async register(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(errors.array()[0].msg, 400);
      }

      const user = await authService.register(req.body);
      logger.info({ userId: user.id }, 'Register controller success');

      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: user,
      });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(errors.array()[0].msg, 400);
      }

      const result = await authService.login(req.body);
      logger.info({ userId: result.user.id }, 'Login controller success');

      res.status(200).json({
        success: true,
        message: 'Logged in successfully',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  },

  async getProfile(req, res, next) {
    try {
      const user = await authService.getProfile(req.user.id);

      res.status(200).json({
        success: true,
        message: 'Profile fetched successfully',
        data: user,
      });
    } catch (err) {
      next(err);
    }
  },

  async logout(req, res) {
    logger.info({ userId: req.user?.id }, 'User logged out');
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  },

  async updateProfile(req, res, next) {
    try {
      const { name } = req.body;
      if (!name?.trim()) throw new AppError('Name is required', 400);
      const user = await authService.updateProfile(req.user.id, { name });
      logger.info({ userId: req.user.id }, 'Update profile controller success');
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: user,
      });
    } catch (err) {
      next(err);
    }
  },

  async deleteAccount(req, res, next) {
    try {
      await authService.deleteAccount(req.user.id);
      logger.info({ userId: req.user.id }, 'Delete account controller success');
      res.status(200).json({
        success: true,
        message: 'Account deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  },

};

module.exports = authController;