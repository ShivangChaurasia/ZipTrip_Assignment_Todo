const express = require("express");
const path = require("path");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT =5000;
const DATA_FILE = path.join(__dirname, "todos.json");

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "dist")));

// Database
function readTodos() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([]));
      return [];
    }
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error reading todos database:", err);
    return [];
  }
}

// Save
function writeTodos(todos) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Error writing to todos database:", err);
    return false;
  }
}

// Utility
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
}

// Endpoints
app.get("/api/todos", (req, res) => {
  const todos = readTodos();
  res.json(todos);
});

app.get("/api/todos/:id", (req, res) => {
  const todos = readTodos();
  const todo = todos.find(t => t.id === req.params.id);
  if (!todo) {
    return res.status(404).json({ error: "Task not found." });
  }
  res.json(todo);
});

app.post("/api/todos", (req, res) => {
  const { text, priority, dueDate, notes } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Task text is required." });
  }

  const todos = readTodos();
  const newTodo = {
    id: generateId(),
    text: text.trim(),
    completed: false,
    priority: priority || "medium",
    dueDate: dueDate || "",
    notes: notes || "",
    createdAt: new Date().toISOString()
  };

  todos.push(newTodo);
  if (writeTodos(todos)) {
    res.status(201).json(newTodo);
  } else {
    res.status(500).json({ error: "Failed to write database." });
  }
});

app.put("/api/todos/:id", (req, res) => {
  const todos = readTodos();
  const todoIndex = todos.findIndex(t => t.id === req.params.id);
  
  if (todoIndex === -1) {
    return res.status(404).json({ error: "Task not found." });
  }

  const updatedTodo = {
    ...todos[todoIndex],
    ...req.body
  };

  updatedTodo.id = req.params.id;

  todos[todoIndex] = updatedTodo;

  if (writeTodos(todos)) {
    res.json(updatedTodo);
  } else {
    res.status(500).json({ error: "Failed to write database." });
  }
});

app.delete("/api/todos/:id", (req, res) => {
  const todos = readTodos();
  const filteredTodos = todos.filter(t => t.id !== req.params.id);

  if (todos.length === filteredTodos.length) {
    return res.status(404).json({ error: "Task not found." });
  }

  if (writeTodos(filteredTodos)) {
    res.json({ message: "Task deleted successfully.", id: req.params.id });
  } else {
    res.status(500).json({ error: "Failed to write database." });
  }
});

// Routing
app.get("/todo", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "todo.html"));
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

// Start
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
