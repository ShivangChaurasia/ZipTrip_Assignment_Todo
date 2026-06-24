import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";

function TodoListApp() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  
  // States
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await fetch("/api/todos");
      const data = await response.json();
      setTodos(data);
    } catch (err) {
      console.error("Error fetching todos:", err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          priority,
          dueDate,
          notes: ""
        })
      });
      if (response.ok) {
        setText("");
        setPriority("medium");
        setDueDate("");
        fetchTodos();
      }
    } catch (err) {
      console.error("Error adding todo:", err);
    }
  };

  const handleToggle = async (id, currentCompleted) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !currentCompleted })
      });
      if (response.ok) {
        fetchTodos();
      }
    } catch (err) {
      console.error("Error toggling todo status:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        fetchTodos();
      }
    } catch (err) {
      console.error("Error deleting todo:", err);
    }
  };

  const priorityWeights = { high: 3, medium: 2, low: 1 };

  // Filters
  const filteredAndSortedTodos = todos
    .filter(todo => {
      const matchesSearch = todo.text.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "completed" && todo.completed) ||
        (statusFilter === "active" && !todo.completed);
      const matchesPriority =
        priorityFilter === "all" || todo.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      if (sortBy === "createdAt") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (sortBy === "dueDate") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === "priority") {
        return priorityWeights[b.priority] - priorityWeights[a.priority];
      }
      return 0;
    });

  return (
    <div className="app-container">
      <header>
        <h1>ZipTrip Tasks</h1>
        <p className="subtitle">Manage your daily goals and itinerary items beautifully</p>
      </header>

      <form onSubmit={handleAdd} className="todo-form">
        <input
          type="text"
          placeholder="What needs to be done?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <button type="submit">
          <span>+ Add Task</span>
        </button>
      </form>

      <div className="controls-container">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <button
            className={`filter-btn ${statusFilter === "all" ? "active" : ""}`}
            onClick={() => setStatusFilter("all")}
          >
            All
          </button>
          <button
            className={`filter-btn ${statusFilter === "active" ? "active" : ""}`}
            onClick={() => setStatusFilter("active")}
          >
            Active
          </button>
          <button
            className={`filter-btn ${statusFilter === "completed" ? "active" : ""}`}
            onClick={() => setStatusFilter("completed")}
          >
            Completed
          </button>
        </div>

        <div className="filter-group">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="filter-btn"
            style={{ padding: "6px 12px" }}
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-btn"
            style={{ padding: "6px 12px" }}
          >
            <option value="createdAt">Sort: Created</option>
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
          </select>
        </div>
      </div>

      <div className="todo-list">
        {filteredAndSortedTodos.length > 0 ? (
          filteredAndSortedTodos.map((todo) => (
            <div
              key={todo.id}
              className={`todo-card ${todo.completed ? "completed" : ""}`}
            >
              <div className="todo-left">
                <label className="custom-checkbox">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggle(todo.id, todo.completed)}
                  />
                  <span className="checkmark"></span>
                </label>
                <div className="todo-content-info">
                  <span className="todo-text">{todo.text}</span>
                  <div className="todo-meta">
                    <span className={`badge ${todo.priority}`}>
                      {todo.priority}
                    </span>
                    {todo.dueDate && (
                      <span className="due-date-meta">
                        Due: {todo.dueDate}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="todo-right">
                <a href={`/todo?id=${todo.id}`} className="link-details">
                  View Details
                </a>
                <button
                  onClick={() => handleDelete(todo.id)}
                  className="btn btn-danger"
                  style={{ padding: "8px 14px", fontSize: "0.85rem" }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">[ ]</div>
            <p>No tasks found. Add a new one above to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <TodoListApp />
  </React.StrictMode>
);
