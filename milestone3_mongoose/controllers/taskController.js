const Task = require("../models/taskmodel");
// Get all tasks
let getTasks = async (req, res, next) => {
  try {
    let priority = req.query.priority;
    let status = req.query.status;
    let search = req.query.search;
    let sort = req.query.sort;
    

    let tasklist = [];

    if (priority) {
      tasklist = await Task.find({
        priority: { $regex: priority, $options: "i" },
      });
    }
    if (status) {
      tasklist = await Task.find({ status: { $regex: status, $options: "i" } });
    }
    if (search) {
      tasklist = await Task.find({ title: { $regex: search, $options: "i" } });
    }
    if (sort) {
      tasklist = await Task.find().sort({ dueDate: -1 });
    } else {
      tasklist = await Task.find();
    }

    res.json(tasklist);
  } catch (error) {
    next(error);
  }
};

// Get a single task by ID
let getTaskById = async (req, res, next) => {
  let id = req.params.id;

  const task = await Task.findById(id);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    return next(error);
  }

  res.status(200).json({
    success: true,
    data: task,
  });
};

// Create a new task
let createTask = async (req, res, next) => {
  try {
    const task = await Task.create(req.body);

    res.status(201).json({
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    let err = new Error(error.message);
    err.statusCode = 400;
    return next(err);
  }
};

// Update task
let updateTask = async (req, res, next) => {
  let id = req.params.id;
  try {
    const task = await Task.findByIdAndUpdate(
      id,
      {
        $set: {
          title: req.body.title,
          description: req.body.description,
          status: req.body.status,
          priority: req.body.priority,
          dueDate: req.body.dueDate,
        },
      },
      { new: true, runValidators: true },
    );

    if (!task) {
      const error = new Error("Task not found");
      error.statusCode = 404;
      return next(error);
    }

    res.status(200).json({
      message: "Task updated successfully",
      data: task,
    });
  } catch (err) {
    const error = new Error(err.message);
    error.statusCode = 400;
    return next(error);
  }
};

// Delete task
let deleteTask = async (req, res, next) => {
  let id = req.params.id;

  const task = await Task.findByIdAndDelete(id);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    return next(error);
  }

  res.status(200).json({
    message: "Task deleted successfully",
    data: task,
  });
};

//view task summary
let viewTaskSummary = async (req, res, next) => {
  try {
    const result = await Task.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    let counts = {
      pending: 0,
      inProgress: 0,
      completed: 0,
      total: 0,
    };

    result.forEach((item) => {
      if (item._id === "pending") counts.pending = item.count;
      if (item._id === "in-progress") counts.inProgress = item.count;
      if (item._id === "completed") counts.completed = item.count;
    });

    counts.total = counts.pending + counts.inProgress + counts.completed;

    res.status(200).json({
      success: true,
      data: counts,
    });
  } catch (error) {
    next(error);
  }
};



// Export functions
module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  viewTaskSummary,
};
