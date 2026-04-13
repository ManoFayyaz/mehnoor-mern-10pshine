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
};

module.exports = authController;