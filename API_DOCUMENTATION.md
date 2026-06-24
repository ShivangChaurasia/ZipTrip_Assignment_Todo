# ZipTrip Tasks - Backend API & Database Reference Documentation

The ZipTrip Task Application utilizes an Express.js backend that serves RESTful endpoints and provides a mock database storage system using a local JSON file. This document details the endpoints, expected JSON payloads, and response structures.

---

## 🌐 General Configuration

*   **Base URL:** `http://localhost:5000` (or local port mapping)
*   **Header Requirements:** `Content-Type: application/json` (for writes)
*   **CORS Policy:** Enabled (`cors()` middleware) to allow client applications to connect from arbitrary origins during development.

---

## 🗄️ Database Schema & Storage

Tasks are persisted in the [todos.json](file:///c:/Users/ACER/Desktop/FullStack_Training/Company%20Projects/ZipTrip/ZipTrip_Assignment_Todo/todos.json) file in the root directory. If the file does not exist when the server starts, it will be automatically initialized as an empty array (`[]`).

### Task Object Data Model

Each task record consists of the following attributes:

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique identifier generated using a combination of timestamps and random numbers in base-36 format. |
| `text` | `string` | The title or text content of the task (required, trimmed of leading/trailing whitespace). |
| `completed` | `boolean` | Flag indicating whether the task is completed (`true`) or active/pending (`false`). |
| `priority` | `string` | Priority ranking. Must be one of: `"low"`, `"medium"`, or `"high"`. Defaults to `"medium"`. |
| `dueDate` | `string` | Optional date in `YYYY-MM-DD` format. Defaults to empty string `""` if not provided. |
| `notes` | `string` | Optional rich text/text area content for itineraries, notes, or descriptions. Defaults to `""`. |
| `createdAt` | `string` | ISO 8601 timestamp string representing the exact creation moment. |

---

## 📡 API Endpoints

### 1. Get All Tasks
Retrieves a list of all current tasks in the database.

*   **Endpoint:** `GET /api/todos`
*   **Authentication:** None
*   **Response:**
    *   **Status Code:** `200 OK`
    *   **Content Type:** `application/json`
    *   **Example Response Body:**
        ```json
        [
          {
            "id": "lpu2bca1fgh",
            "text": "Book flight to Tokyo",
            "completed": false,
            "priority": "high",
            "dueDate": "2026-07-01",
            "notes": "Check baggage allowances for JAL.",
            "createdAt": "2026-06-24T17:15:30.456Z"
          }
        ]
        ```

---

### 2. Get Task by ID
Retrieves details of a specific task.

*   **Endpoint:** `GET /api/todos/:id`
*   **Authentication:** None
*   **URL Parameters:**
    *   `id` (string): The unique task ID.
*   **Success Response:**
    *   **Status Code:** `200 OK`
    *   **Example Response Body:**
        ```json
        {
          "id": "lpu2bca1fgh",
          "text": "Book flight to Tokyo",
          "completed": false,
          "priority": "high",
          "dueDate": "2026-07-01",
          "notes": "Check baggage allowances for JAL.",
          "createdAt": "2026-06-24T17:15:30.456Z"
        }
        ```
*   **Error Response:**
    *   **Status Code:** `404 Not Found`
    *   **Response Body:**
        ```json
        { "error": "Task not found." }
        ```

---

### 3. Create Task
Adds a new task to the database. The backend automatically handles generating the unique ID, setting the `completed` flag to `false`, and attaching the current ISO timestamp to `createdAt`.

*   **Endpoint:** `POST /api/todos`
*   **Authentication:** None
*   **Request Headers:** `Content-Type: application/json`
*   **Request Body Schema:**
    *   `text` (string, required): Title of the task.
    *   `priority` (string, optional): `"low"`, `"medium"`, or `"high"`. Defaults to `"medium"`.
    *   `dueDate` (string, optional): Date format `YYYY-MM-DD`. Defaults to `""`.
    *   `notes` (string, optional): Detailed descriptions or notes. Defaults to `""`.
*   **Example Request Body:**
    ```json
    {
      "text": "Prepare travel documentation",
      "priority": "medium",
      "dueDate": "2026-06-30",
      "notes": "Passport, visa, travel insurance receipt."
    }
    ```
*   **Success Response:**
    *   **Status Code:** `201 Created`
    *   **Response Body:**
        ```json
        {
          "id": "lpu3bcd2klm",
          "text": "Prepare travel documentation",
          "completed": false,
          "priority": "medium",
          "dueDate": "2026-06-30",
          "notes": "Passport, visa, travel insurance receipt.",
          "createdAt": "2026-06-24T17:16:45.123Z"
        }
        ```
*   **Error Responses:**
    *   **Status Code:** `400 Bad Request` (Missing required title field)
        ```json
        { "error": "Task text is required." }
        ```
    *   **Status Code:** `500 Internal Server Error` (Database write failure)
        ```json
        { "error": "Failed to write database." }
        ```

---

### 4. Update Task
Updates specific fields of an existing task. Fields that are not included in the request body will retain their previous values. The `id` parameter cannot be changed; the backend locks the existing ID.

*   **Endpoint:** `PUT /api/todos/:id`
*   **Authentication:** None
*   **URL Parameters:**
    *   `id` (string): The unique task ID to update.
*   **Request Headers:** `Content-Type: application/json`
*   **Request Body Schema (All fields optional):**
    *   `text` (string): Updated title.
    *   `completed` (boolean): Updated status.
    *   `priority` (string): `"low"`, `"medium"`, or `"high"`.
    *   `dueDate` (string): Updated due date format.
    *   `notes` (string): Updated detailed notes.
*   **Example Request Body (Toggling Status & Adding Notes):**
    ```json
    {
      "completed": true,
      "notes": "All documents are printed and signed."
    }
    ```
*   **Success Response:**
    *   **Status Code:** `200 OK`
    *   **Response Body:**
        ```json
        {
          "id": "lpu3bcd2klm",
          "text": "Prepare travel documentation",
          "completed": true,
          "priority": "medium",
          "dueDate": "2026-06-30",
          "notes": "All documents are printed and signed.",
          "createdAt": "2026-06-24T17:16:45.123Z"
        }
        ```
*   **Error Responses:**
    *   **Status Code:** `404 Not Found` (Task does not exist)
        ```json
        { "error": "Task not found." }
        ```
    *   **Status Code:** `500 Internal Server Error` (Database write failure)
        ```json
        { "error": "Failed to write database." }
        ```

---

### 5. Delete Task
Permanently deletes a task from the database.

*   **Endpoint:** `DELETE /api/todos/:id`
*   **Authentication:** None
*   **URL Parameters:**
    *   `id` (string): The unique task ID to delete.
*   **Success Response:**
    *   **Status Code:** `200 OK`
    *   **Response Body:**
        ```json
        {
          "message": "Task deleted successfully.",
          "id": "lpu3bcd2klm"
        }
        ```
*   **Error Response:**
    *   **Status Code:** `404 Not Found` (Task not found)
        ```json
        { "error": "Task not found." }
        ```
