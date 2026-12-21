const Task = require('../models/Task');

// @desc   Get all tasks (supports ?search=&status=&priority=)
// @route  GET /api/tasks
const getTasks = async (req, res, next) => {
  try {
    const { search, status, priority } = req.query;
    const filter = {};

    if (search && search.trim() !== '') {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc   Get dashboard counts
// @route  GET /api/tasks/stats
const getTaskStats = async (req, res, next) => {
  try {
    const [total, pending, inProgress, completed] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: 'Pending' }),
      Task.countDocuments({ status: 'In Progress' }),
      Task.countDocuments({ status: 'Completed' }),
    ]);

    res.json({ total, pending, inProgress, completed });
  } catch (error) {
    next(error);
  }
};

// @desc   Get single task
// @route  GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    next(error);
  }
};

// @desc   Create a new task
// @route  POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, deadline } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      deadline: deadline || null,
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

// @desc   Update an existing task
// @route  PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, deadline } = req.body;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        status,
        priority,
        deadline: deadline || null,
      },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
};

// @desc   Delete a task
// @route  DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully', id: task._id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};