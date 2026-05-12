const router = require('express').Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post(
  '/register',
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required'),
    body('email')
      .optional()
      .isEmail()
      .withMessage('Please provide a valid email'),
    body('username')
      .optional()
      .isLength({ min: 3, max: 20 })
      .withMessage('Username must be between 3 and 20 characters'),
    body('password')
      .isLength({ min: 1, max: 10 })
      .withMessage('Password must be between 1 and 10 characters'),
  ],
  authController.register
);

router.post(
  '/login',
  [
    body('password')
      .notEmpty()
      .withMessage('Password is required'),
  ],
  authController.login
);

router.get('/profile', authenticate, authController.getProfile);
router.post('/logout', authenticate, authController.logout);
router.put('/profile', authenticate, authController.updateProfile);
router.delete('/profile', authenticate, authController.deleteAccount);
module.exports = router;

