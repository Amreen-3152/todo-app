const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

// GET /api/todos  — get all todos for logged-in user
const getTodos = async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    let query = 'SELECT * FROM todos WHERE user_id = ?';
    const params = [req.user.id];

    if (status) { query += ' AND status = ?'; params.push(status); }
    if (priority) { query += ' AND priority = ?'; params.push(priority); }
    if (search) { query += ' AND title LIKE ?'; params.push(`%${search}%`); }

    query += ' ORDER BY created_at DESC';

    const [todos] = await pool.execute(query, params);
    res.json({ success: true, data: todos, total: todos.length });
  } catch (error) {
    console.error('GetTodos error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// GET /api/todos/:id
const getTodoById = async (req, res) => {
  try {
    const [todos] = await pool.execute(
      'SELECT * FROM todos WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (todos.length === 0) {
      return res.status(404).json({ success: false, message: 'Todo not found.' });
    }
    res.json({ success: true, data: todos[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// POST /api/todos
const createTodo = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, priority, due_date } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO todos (user_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, title, description || null, priority || 'medium', due_date || null]
    );

    const [newTodo] = await pool.execute('SELECT * FROM todos WHERE id = ?', [result.insertId]);

    res.status(201).json({ success: true, message: 'Todo created.', data: newTodo[0] });
  } catch (error) {
    console.error('CreateTodo error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// PUT /api/todos/:id
const updateTodo = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const [existing] = await pool.execute(
      'SELECT id FROM todos WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Todo not found.' });
    }

    const { title, description, status, priority, due_date } = req.body;

    await pool.execute(
      `UPDATE todos SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        status = COALESCE(?, status),
        priority = COALESCE(?, priority),
        due_date = COALESCE(?, due_date)
      WHERE id = ? AND user_id = ?`,
      [title, description, status, priority, due_date, req.params.id, req.user.id]
    );

    const [updated] = await pool.execute('SELECT * FROM todos WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Todo updated.', data: updated[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// DELETE /api/todos/:id
const deleteTodo = async (req, res) => {
  try {
    const [existing] = await pool.execute(
      'SELECT id FROM todos WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Todo not found.' });
    }

    await pool.execute('DELETE FROM todos WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ success: true, message: 'Todo deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

module.exports = { getTodos, getTodoById, createTodo, updateTodo, deleteTodo };
