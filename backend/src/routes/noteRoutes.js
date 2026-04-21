const router = require('express').Router();
const { body } = require('express-validator');
const noteController = require('../controllers/noteController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', noteController.getAllNotes);
router.get('/:id', noteController.getNoteById);

router.post(
  '/',
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 255 })
      .withMessage('Title cannot exceed 255 characters'),
    body('content')
      .optional()
      .isString()
      .withMessage('Content must be a string'),
    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be an array'),
    body('isPinned')
      .optional()
      .isBoolean()
      .withMessage('isPinned must be a boolean'),
  ],
  noteController.createNote
);

router.put(
  '/:id',
  [
    body('title')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Title cannot be empty')
      .isLength({ max: 255 })
      .withMessage('Title cannot exceed 255 characters'),
    body('content')
      .optional()
      .isString()
      .withMessage('Content must be a string'),
    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be an array'),
    body('isPinned')
      .optional()
      .isBoolean()
      .withMessage('isPinned must be a boolean'),
  ],
  noteController.updateNote
);

router.delete('/:id', noteController.deleteNote);
router.patch('/:id/pin', noteController.togglePin);

module.exports = router;