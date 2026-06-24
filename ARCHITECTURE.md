# ZipTrip Tasks - System Architecture Documentation

This document explains the structural layout, data flow, page routing system, state management, and design choices made in the ZipTrip Todo Application.

---

## 🏛️ System Architecture Overview

The application utilizes a classic **Client-Server** model. During development, Vite and Express operate as distinct processes, communicating via a configured network proxy. In production, Express serves both as the API gateway and the static file host for precompiled assets.

```mermaid
graph TD
    A[Client Browser] -->|HTTP Page Request| B[Express Web Server / server.js]
    A -->|Fetch REST API Requests| B
    B -->|Serve compiled assets| A
    B -->|Read / Write Synchronously| C[(Local Database / todos.json)]
    
    subgraph Client Application (React Bundle)
        D[list.jsx / List Page]
        E[detail.jsx / Details Page]
    end
    A -.-> D
    A -.-> E
```

---

## 🖥️ Client-Side Architecture (React 18)

The frontend is built using standard React Hooks (`useState`, `useEffect`) and native fetch requests. It is split into two independent modules corresponding to the application's multi-page layout.

### 1. Multi-Page Entry System
Rather than using a client-side router (like React Router), the application utilizes **multi-page HTML entries** served by the backend.
*   **Main Page Entry:** [index.html](file:///c:/Users/ACER/Desktop/FullStack_Training/Company%20Projects/ZipTrip/ZipTrip_Assignment_Todo/index.html) loads [list.jsx](file:///c:/Users/ACER/Desktop/FullStack_Training/Company%20Projects/ZipTrip/ZipTrip_Assignment_Todo/src/list.jsx).
*   **Task Details Entry:** [todo.html](file:///c:/Users/ACER/Desktop/FullStack_Training/Company%20Projects/ZipTrip/ZipTrip_Assignment_Todo/todo.html) loads [detail.jsx](file:///c:/Users/ACER/Desktop/FullStack_Training/Company%20Projects/ZipTrip/ZipTrip_Assignment_Todo/src/detail.jsx).

This guarantees distinct JS bundles for each route, optimizing loading times and browser cache efficiency.

### 2. State & Filtering Flow on the List View
[list.jsx](file:///c:/Users/ACER/Desktop/FullStack_Training/Company%20Projects/ZipTrip/ZipTrip_Assignment_Todo/src/list.jsx) maintains a single source of truth (`todos` state array) fetched from the backend. The filtering and sorting are computed **on-the-fly** during rendering to prevent state synchronization bugs:

```javascript
// Dynamic filters calculated during render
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
    // Sort implementation for Created Date, Due Date, and Priority weights
  });
```

### 3. Detail Page Loading and Form States
[detail.jsx](file:///c:/Users/ACER/Desktop/FullStack_Training/Company%20Projects/ZipTrip/ZipTrip_Assignment_Todo/src/detail.jsx) relies on standard browser query parameters to determine which task to manage:
1.  On mounting, the component extracts the `id` param using `URLSearchParams(window.location.search)`.
2.  An API request fetches details for the identified task.
3.  If the task exists, the local form states are populated (Title, Status, Priority, Due Date, Notes).
4.  Submitting the form triggers a `PUT` request containing the modified fields.
5.  Deleting the task fires a `DELETE` request, prompts a confirmation dialog, and triggers a window redirection (`window.location.href = "/"`) back to the task list on success.

---

## 🎨 Styling System & Aesthetics (Vanilla CSS)

All design variables and layout definitions reside in [styles.css](file:///c:/Users/ACER/Desktop/FullStack_Training/Company%20Projects/ZipTrip/ZipTrip_Assignment_Todo/src/styles.css). 

### 1. Design Tokens (CSS Variables)
Colors, shadows, typography, and transition constants are centralized in the `:root` pseudo-class for consistency:
*   `--primary`: Indigo accent color (`#4f46e5`) representing primary branding.
*   `--success`: Mint emerald color (`#10b981`) for completed statuses.
*   `--high-priority` / `--med-priority` / `--low-priority`: Dynamic visual indicators for task urgency levels.
*   `--transition-smooth`: Standardized cubic-bezier duration (`all 0.3s cubic-bezier(0.4, 0, 0.2, 1)`) for micro-animations.

### 2. Glassmorphism and Background Layers
The panel container implements a frosted glass aesthetic overlaying gradient radial background shapes:
```css
.app-container {
  background: var(--panel-bg); /* rgba(255, 255, 255, 0.7) */
  backdrop-filter: blur(16px);
  border: 1px solid var(--card-border);
  box-shadow: var(--shadow-card), var(--shadow-neon);
}
```
This is paired with subtle translation animations (`fadeIn` and `slideUp`) that give the interface a smooth, high-quality, and interactive depth.

---

## ⚙️ Build and Proxy Configuration

The integration between Vite (Frontend compiler) and Express (Backend server) is governed by configuration mappings.

### 1. Development Proxy (`vite.config.js`)
To avoid Cross-Origin Resource Sharing (CORS) issues when running Vite on port `5173` and Express on port `5000`, the Vite server includes a proxy configuration. Requests starting with `/api` are intercepted and forwarded to the backend:
```javascript
server: {
  proxy: {
    "/api": {
      target: "http://localhost:5000",
      changeOrigin: true
    }
  }
}
```

### 2. Multi-Page Bundling Configuration
In order for Vite to recognize both page entry points and compile them correctly into the production bundle, the inputs are registered inside the rollupOptions configuration block:
```javascript
build: {
  rollupOptions: {
    input: {
      main: resolve(__dirname, "index.html"),
      todo: resolve(__dirname, "todo.html")
    }
  }
}
```

### 3. Production Static Asset Hosting (`server.js`)
When running in production mode, the Express server is configured to serve compiled frontend assets from the `dist` folder:
```javascript
app.use(express.static(path.join(__dirname, "dist")));
```
It handles index fallbacks and route routing using fallback hooks:
*   `app.get("/todo", ...)` points to `dist/todo.html`
*   `app.get("*", ...)` serves `dist/index.html` as the default fallback route.
