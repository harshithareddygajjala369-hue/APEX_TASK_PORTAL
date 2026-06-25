const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { validateTask } = require('../middleware/validate');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all task endpoints with authentication
router.use(authMiddleware);

// Wrapper for async route handlers to catch errors
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// GET /api/tasks/stats - Get dashboard statistics scoped to user
router.get('/stats', asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const stats = await db.getStats(userId);
  res.json({
    success: true,
    dbMode: db.getDbMode(),
    data: stats
  });
}));

// GET /api/tasks - Get list of tasks scoped to user
router.get('/', asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { search, status, sort } = req.query;
  const tasks = await db.getTasks({ userId, search, status, sort });
  
  res.json({
    success: true,
    dbMode: db.getDbMode(),
    count: tasks.length,
    data: tasks
  });
}));

// GET /api/tasks/:id - Get single task scoped to user
router.get('/:id', asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const task = await db.getTaskById(id, userId);
  
  if (!task) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found or access denied.`
    });
  }
  
  res.json({
    success: true,
    dbMode: db.getDbMode(),
    data: task
  });
}));

// POST /api/tasks - Create task scoped to user
router.post('/', validateTask, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { title, description, status, deadline } = req.sanitizedBody;
  const task = await db.createTask({ userId, title, description, status, deadline });
  
  res.status(201).json({
    success: true,
    dbMode: db.getDbMode(),
    message: 'Task created successfully!',
    data: task
  });
}));

// PUT /api/tasks/:id - Update task scoped to user
router.put('/:id', validateTask, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { title, description, status, deadline } = req.sanitizedBody;
  
  // Verify ownership
  const existingTask = await db.getTaskById(id, userId);
  if (!existingTask) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found or access denied.`
    });
  }
  
  const updatedTask = await db.updateTask(id, userId, { title, description, status, deadline });
  res.json({
    success: true,
    dbMode: db.getDbMode(),
    message: 'Task updated successfully!',
    data: updatedTask
  });
}));

// DELETE /api/tasks/:id - Delete task scoped to user
router.delete('/:id', asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  
  // Verify ownership
  const existingTask = await db.getTaskById(id, userId);
  if (!existingTask) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${id} not found or access denied.`
    });
  }
  
  const deleted = await db.deleteTask(id, userId);
  if (!deleted) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete task due to an internal error.'
    });
  }
  
  res.json({
    success: true,
    dbMode: db.getDbMode(),
    message: 'Task deleted successfully!'
  });
}));

module.exports = router;
