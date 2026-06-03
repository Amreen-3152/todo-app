const express = require('express');
const { body } = require('express-validator');
const { getTodos, getTodoById, createTodo, updateTodo, deleteTodo } = require('../controllers/todoController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All todo routes are protected
router.use(authMiddleware);

const todoValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 255 }),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
];

router.get('/', getTodos);
router.get('/:id', getTodoById);
router.post('/', todoValidation, createTodo);
router.put('/:id', todoValidation, updateTodo);
router.delete('/:id', deleteTodo);

module.exports = router;
