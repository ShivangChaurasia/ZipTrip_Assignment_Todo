import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";

function TodoDetailApp() {
  const [todoId, setTodoId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [text, setText] = useState("");
  const [completed, setCompleted] = useState(false);
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [createdAt, setCreatedAt] = useState("");

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const id = queryParams.get("id");
    if (id) {
      setTodoId(id);
      fetchDetails(id);
    } else {
      setError("No Task ID provided in query parameters.");
      setLoading(false);
    }
  }, []);

  const fetchDetails = async (id) => {
    try {
      const response = await fetch(`/api/todos/${id}`);
      if (!response.ok) {
        throw new Error("Task not found or failed to load details.");
      }
      const data = await response.json();
      
      setText(data.text);
      setCompleted(data.completed);
      setPriority(data.priority);
      setDueDate(data.dueDate || "");
      setNotes(data.notes || "");
      setCreatedAt(data.createdAt);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setSuccess("");
    try {
      const response = await fetch(`/api/todos/${todoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          completed,
          priority,
          dueDate,
          notes: notes.trim()
        })
      });

      if (response.ok) {
        setSuccess("Changes saved successfully!");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        throw new Error("Failed to save changes.");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to permanently delete this task?")) return;

    try {
      const response = await fetch(`/api/todos/${todoId}`, {
        method: "DELETE"
      });
      if (response.ok) {
        alert("Task deleted successfully.");
        window.location.href = "/";
      } else {
        throw new Error("Failed to delete task.");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <h1>Loading details...</h1>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-container">
        <h1>Error</h1>
        <p className="subtitle" style={{ color: "var(--high-priority)" }}>{error}</p>
        <a href="/" className="btn btn-secondary">
          ← Back to Task List
        </a>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h1>Task Details</h1>
          <p className="subtitle">View and update specific task details</p>
        </div>
        <a href="/" className="btn btn-secondary" style={{ height: "fit-content" }}>
          ← Back to List
        </a>
      </header>

      {success && (
        <div style={{
          background: "rgba(16, 185, 129, 0.08)",
          color: "#065f46",
          border: "1px solid rgba(16, 185, 129, 0.25)",
          padding: "12px 16px",
          borderRadius: "10px",
          marginBottom: "20px",
          fontSize: "0.95rem"
        }}>
          {success}
        </div>
      )}

      <form onSubmit={handleSave} className="detail-card">
        <div className="detail-row">
          <label>Task Title</label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
        </div>

        <div className="detail-row">
          <label>Status</label>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <label className="custom-checkbox">
              <input
                type="checkbox"
                checked={completed}
                onChange={() => setCompleted(!completed)}
              />
              <span className="checkmark"></span>
            </label>
            <span style={{ fontSize: "0.95rem", color: completed ? "var(--success)" : "var(--text-muted)" }}>
              {completed ? "Completed" : "Active / Incomplete"}
            </span>
          </div>
        </div>

        <div className="detail-row">
          <label>Priority</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ width: "fit-content" }}>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>

        <div className="detail-row">
          <label>Due Date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            style={{ width: "fit-content" }}
          />
        </div>

        <div className="detail-row">
          <label>Created On</label>
          <span style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>
            {new Date(createdAt).toLocaleString()}
          </span>
        </div>

        <div className="detail-row vertical">
          <label>Notes & Detailed Description</label>
          <textarea
            placeholder="Add detailed task requirements, subtasks, flight itineraries, or notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="detail-actions">
          <button type="button" onClick={handleDelete} className="btn btn-danger">
            Delete Task
          </button>
          
          <div className="detail-actions-right">
            <a href="/" className="btn btn-secondary">
              Cancel
            </a>
            <button type="submit" className="btn">
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <TodoDetailApp />
  </React.StrictMode>
);
