const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Note = require('../models/Note');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const authService = {
  async register({ name, username, email, password }) {
  // 1. Build a dynamic search array
  const searchConditions = [];
  if (email) searchConditions.push({ email });
  if (username) searchConditions.push({ username });

  // 2. Only check for existing users if we have an email or username to check
  if (searchConditions.length > 0) {
    const existingUser = await User.findOne({ $or: searchConditions });

    if (existingUser) {
      // Determine which field caused the conflict
      const isEmailConflict = email && existingUser.email === email;
      const field = isEmailConflict ? 'Email' : 'Username';
      throw new AppError(`${field} already registered`, 409);
    }
  }

  // 3. Create the user
  const user = await User.create({ name, email, username, password });
  
  logger.info({ userId: user._id }, 'User registered successfully');

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    username: user.username,
    createdAt: user.createdAt,
  };
},

  async login({ email, username, password }) {
    let user;
    
    if (email) {
      user = await User.findOne({ email }).select('+password');
    } else if (username) {
      user = await User.findOne({ username }).select('+password');
    } else {
      throw new AppError('Please provide email or username', 400);
    }

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    logger.info({ userId: user._id }, 'User logged in successfully');

    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
      },
    };
  },
  
  async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    logger.info({ userId }, 'Profile fetched successfully');
    return user;
  },

   async updateProfile(userId, { name }) {
    const user = await User.findByIdAndUpdate(
      userId,
      { name },
      { new: true, runValidators: true }
    );
    if (!user) throw new AppError('User not found', 404);
    logger.info({ userId }, 'Profile updated successfully');
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      createdAt: user.createdAt,
    };
  },

  async deleteAccount(userId) {
    const user = await User.findByIdAndDelete(userId);
    if (!user) throw new AppError('User not found', 404);
    await Note.deleteMany({ user: userId });
    logger.info({ userId }, 'Account deleted successfully');
    return true;
  },

};


module.exports = authService;