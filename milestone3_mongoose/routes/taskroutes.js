const express = require("express");
const router = express.Router();

const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  viewTaskSummary,
} = require("../controllers/taskController");

// Get all tasks
router.get("/", getTasks);

// Get task summary
router.get("/summary", viewTaskSummary);

// Get one task
router.get("/:id", getTaskById);

// Create a task
router.post("/", createTask);

// Update a task
router.patch("/:id", updateTask);

// Delete a task
router.delete("/:id", deleteTask);


module.exports = router;
