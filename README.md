# Backend Audit Trail Service

This project implements a backend service that tracks every change made to an entity over time and allows querying historical state, inspecting changes, and reconstructing entity data at any point in time.

The system is intentionally designed to be **diff-based**, **explicit**, and fully controlled by application code, without using database triggers, ORM auto-audit features, versioned tables, or full snapshots.

---

## 📌 Problem Statement

The goal of this project is to design and implement a backend system that:

- Records every change made to a Project entity
- Stores an audit trail for each change
- Allows querying what changed and when
- Allows reconstructing the state of a project at any timestamp
- Avoids storing full snapshots on every update

This problem is commonly encountered in systems requiring auditing, compliance, and historical inspection.

---

## 🧱 Core Entity: Project

A project has the following structure:

```json
{
  "id": "string",
  "data": {
    "any": "json"
  }
}
```

The structure of `data` is schema-less and can evolve over time, so the system must support flexible and dynamic fields.

---

## 🧱 Data Model

### Projects Table

Stores only the latest state of a project.

```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  deleted_at TIMESTAMP NULL
);
```

- `data` is stored as JSONB to allow schema flexibility
- `deleted_at` is used for soft deletion
- No historical versions are stored here

### Audit Events Table

Stores the complete change history as diffs.

```sql
CREATE TABLE audit_events (
  id SERIAL PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  diff JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

Each audit event contains:

- Entity type (`project`)
- Entity ID
- Action (`create`, `update`, `delete`)
- Timestamp
- Diff containing only changed fields

---

## 🔍 How Diffs Are Computed

Diffs are computed entirely in application code.

### On Create

The full data object is stored as the initial diff.

### On Update (partial updates only)

1. Fetch the current state from the database
2. Merge the existing data with the incoming partial update
3. Compare old and new values field-by-field
4. Store only the changed fields in the diff

Example diff:

```json
{
  "price": { "old": 100, "new": 120 },
  "status": { "old": "draft", "new": "approved" }
}
```

### On Delete

- The project is soft deleted
- The full last state is stored in the audit event

---

## 🕰️ State Reconstruction

To reconstruct a project's state at a given timestamp:

1. Fetch all audit events for the project up to the given time
2. Sort them chronologically
3. Start with an empty object
4. Replay each diff in order
5. If a delete event is encountered, return null

This approach guarantees correctness without storing full snapshots.

---

## 🔄 Supported Operations

- Create a project
- Update a project (partial updates only)
- Delete a project
- Fetch full audit history
- Reconstruct project state at a given timestamp

---

## 🚀 API Endpoints

### Create Project

```http
POST /projects/:id
```

### Update Project

```http
PATCH /projects/:id
```

### Delete Project

```http
DELETE /projects/:id
```

### Fetch Audit History

```http
GET /projects/:id/history
```

### Reconstruct State

```http
GET /projects/:id/state?at=<ISO_TIMESTAMP>
```

---

## 🧪 Testing

The API was tested using Postman by performing the following steps:

1. Create a project
2. Apply multiple partial updates
3. Fetch the full audit history
4. Reconstruct project state at different timestamps
5. Verify deletion behavior

---

## 🛠️ Tech Stack

- Node.js
- Express
- TypeScript
- PostgreSQL
- pg (no ORM)

All database interactions are written using explicit SQL queries.

---

## ▶️ Running the Project Locally

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd backend-audit
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://<user>:<password>@<host>/<db>?sslmode=require
```

### 4. Apply database schema

Make sure PostgreSQL and `psql` are installed, then run:

```bash
psql "$DATABASE_URL" < db/schema.sql
```

This will create the required tables.

### 5. Run the server

```bash
npm run dev
```

The server will start on:

```
http://localhost:3000
```

---

## 📈 Scaling Considerations

At scale, reconstructing state by replaying all events may become expensive.

Possible optimizations include:

- Periodic checkpointing
- Caching reconstructed states
- Limiting replay windows

These optimizations were intentionally not implemented to keep the design simple and aligned with the assignment constraints.

---

## ⚖️ Design Trade-offs

The primary trade-off is the cost of replaying all audit events to reconstruct state. While this approach ensures correctness and transparency, a production system would likely introduce controlled snapshotting or caching strategies.