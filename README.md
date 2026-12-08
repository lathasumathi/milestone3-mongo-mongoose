# Task Management System — Milestone 3 (MongoDB & Mongoose)

A pair of backend-only REST APIs for managing tasks, built with **Node.js**, **Express.js**, and **MongoDB** (via **Mongoose** ODM). This document covers both Milestone 3 variants:

- **`milestone3_mongo`** — Full-featured version with environment configuration (`.env`), filtering, searching, sorting, statistics, input validation, and Render deployment config.
- **`milestone3_mongoose`** — Simplified version with hardcoded connection, core CRUD, summary endpoint, and Express error-middleware pattern.

Both support full CRUD operations (Create, Read, Update, Delete) plus task statistics/summary.

---

## Technologies

- **Node.js** — JavaScript runtime
- **Express.js** — Web framework for the REST API
- **MongoDB** — NoSQL database
- **Mongoose** — ODM (Object Data Modeling) for MongoDB
- **dotenv** — Environment variable management (`milestone3_mongo` only)

---

## Project Variants at a Glance

| Feature | milestone3_mongo | milestone3_mongoose |
|---|---|---|
| Entry point | `server.js` | `server.js` |
| Environment config | `dotenv` (`.env`) | None (hardcoded values) |
| MongoDB URI | From `MONGO_URI` (default `mongodb://localhost:27017/taskmanager`) | Hardcoded `mongodb://localhost:27017/mytasks` |
| Port | `PORT` env (default `3000`) | Hardcoded `3000` |
| Health-check route | `GET /` | `GET /test` |
| Task routes | Mounted under `/api/tasks` | Mounted under `/api/tasks` |
| Stats endpoint | `GET /api/tasks/stats` | `GET /api/tasks/summary` |
| Status enum | `Pending`, `In-Progress`, `Completed` | `pending`, `in-progress`, `completed` |
| Priority enum | `Low`, `Medium`, `High` | `low`, `medium`, `high` |
| `dueDate` | Optional | Required |
| Input validation | Rich (required fields, enum, date, ObjectId) | Basic |
| Error handling | Inline try/catch + middleware | `next(error)` middleware |
| Deployment | `render.yaml` ready (Render + Atlas) | — |
| Testing | `test_api.js` + screenshots docx | Screenshots docx |

---

## Folder Structure (each variant)

```
milestone3_*/
├── config/
│   └── db.js                # MongoDB/Mongoose connection
├── controllers/
│   └── taskController.js    # Controller logic for task routes
├── models/
│   └── Task.js / taskmodel.js   # Mongoose schema and model
├── routes/
│   └── taskroutes.js        # Express route definitions
├── .env                     # (milestone3_mongo only, local — not committed)
├── .env.example             # (milestone3_mongo only)
├── .gitignore
├── package.json             # Project metadata and dependencies
├── server.js                # Express app entry point
└── README.md
```

---

## Prerequisites

- Node.js (v18 or higher recommended)
- MongoDB Community Server running locally (default port `27017`), **or** a MongoDB Atlas cluster

---

## Installation and Execution

### 1. Navigate to the variant you want to run

```bash
cd milestone3_mongo        # or milestone3_mongoose
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

**milestone3_mongo:**
```bash
copy .env.example .env
```

Edit `.env` and set your MongoDB connection string:

```
MONGO_URI=mongodb://localhost:27017/taskmanager
PORT=3000
NODE_ENV=development
```

For MongoDB Atlas, replace the URI with your Atlas connection string:
```
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/taskmanager?retryWrites=true&w=majority
PORT=3000
```

**milestone3_mongoose:** No `.env` is required — the connection string is hardcoded in `config/db.js` as `mongodb://localhost:27017/mytasks`.

### 4. Run the server

```bash
npm start
```

Expected output:
```
Server started on port 3000
MongoDB connected successfully
```

The API will be available at `http://localhost:3000`.

---

## API Documentation

Base URL (local): `http://localhost:3000`  
All task routes are mounted under `/api/tasks`.

### Endpoint Summary

| # | Method | Endpoint | Purpose |
|---|---|---|---|
| 1 | GET | `/` (mongo) / `/test` (mongoose) | Health check |
| 2 | POST | `/api/tasks` | Create a task |
| 3 | GET | `/api/tasks` | Get all tasks (filter, search, sort) |
| 4 | GET | `/api/tasks/:id` | Get a single task by ID |
| 5 | PUT / PATCH | `/api/tasks/:id` | Update a task (full or partial) |
| 6 | DELETE | `/api/tasks/:id` | Delete a task by ID |
| 7 | GET | `/api/tasks/stats` (mongo) | Task statistics grouped by status |
| 7 | GET | `/api/tasks/summary` (mongoose) | Task summary grouped by status |

### Query Parameters (GET /api/tasks — milestone3_mongo)

| Parameter | Description | Example |
|---|---|---|
| `status` | Filter by task status | `?status=Pending` |
| `priority` | Filter by task priority | `?priority=High` |
| `search` | Search by title (partial, case-insensitive) | `?search=report` |
| `sort` | Sort order: `latest`, `oldest`, `dueDate` | `?sort=latest` |

### Example: Create a Task

**Request**
```http
POST /api/tasks
Content-Type: application/json

{
  "title": "Complete project report",
  "description": "Finish the milestone 3 documentation",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2026-12-10"
}
```

**Response (201)**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "...",
    "title": "Complete project report",
    "description": "Finish the milestone 3 documentation",
    "status": "Pending",
    "priority": "High",
    "dueDate": "2026-12-10T00:00:00.000Z",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### Example: Task Statistics (milestone3_mongo)

**Request**
```http
GET /api/tasks/stats
```

**Response (200)**
```json
{
  "success": true,
  "data": {
    "total": 5,
    "pending": 2,
    "inProgress": 2,
    "completed": 1
  }
}
```

### Example: Task Summary (milestone3_mongoose)

**Request**
```http
GET /api/tasks/summary
```

**Response (200)**
```json
{
  "success": true,
  "data": {
    "pending": 2,
    "inProgress": 2,
    "completed": 1,
    "total": 5
  }
}
```

### Common Error Responses

| Status | Meaning |
|---|---|
| 400 | Bad Request — invalid ID format, missing/invalid fields, enum or date errors |
| 404 | Task not found |
| 500 | Internal Server Error |
---

## Testing

All endpoints were tested using Postman / real HTTP requests against a locally running server:

- Create task (valid payload) → 201
- Get all tasks → 200
- Get task by ID (valid) → 200
- Update task (full/partial) → 200
- Delete task → 200
- Filter by status / priority → 200
- Search by title → 200
- Sort by latest / oldest / dueDate → 200
- Statistics / summary → 200
- Missing title / invalid enum / invalid date → 400
- Invalid ObjectId format → 400
- Valid ID, task not found → 404

See `test_api.js` (`milestone3_mongo`) and the `*_api_testing_screenshots.docx` files in each project folder for captured results.

---

## Deployment Information (milestone3_mongo — Render + MongoDB Atlas)

This project is ready for deployment on [Render](https://render.com) using MongoDB Atlas.

### Render Deployment Steps

1. Push this repository to GitHub.
2. Create a new **Web Service** on Render and connect your GitHub repo.
3. Set the following environment variables in the Render dashboard:
   - `MONGO_URI` — your MongoDB Atlas connection string
   - `PORT` — Render assigns this automatically (code uses `process.env.PORT || 3000`)
4. Set the build command: `npm install`
5. Set the start command: `npm start`
6. Deploy and test the live URL.

### Render Configuration Checklist

- [ ] Code pushed to GitHub
- [ ] `package.json` has `"start": "node server.js"`
- [ ] `MONGO_URI` set in Render environment variables (MongoDB Atlas URI)
- [ ] `.env` is in `.gitignore` (never commit real credentials)
- [ ] MongoDB Atlas IP whitelist allows Render (or allow `0.0.0.0/0`)

See `render.yaml` in `milestone3_mongo`.

---

## License

ISC

---

*This README combines documentation for both Milestone 3 variants: `milestone3_mongo` and `milestone3_mongoose`.*
