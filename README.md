# TaskFlow

A full-stack MERN task manager with a responsive dashboard, List and Kanban Board views, Light/Dark themes, and real-time progress tracking.

## Features
- **Full CRUD:** Create, edit, toggle completion, change status inline, and delete tasks with a confirmation modal.
- **Dual Views:** Switch between **List** and **Board** (`Pending`, `In Progress`, `Completed`) views with persisted preference.
- **Search & Filters:** Filter tasks by title, status, and priority, with overdue deadline indicators.
- **Dashboard Stats:** Live counters (`Total`, `Pending`, `In Progress`, `Completed`) with a completion progress bar.
- **Modern UI:** Slide-over drawer form, soft tinted status/priority badges, toast notifications, loading skeletons, and Light/Dark mode.

## Tech Stack
- **Frontend:** React (Vite), `axios`, `lucide-react`, plain CSS
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB (local instance)

## Folder Structure
```text
TaskFlow/
├── client/          # React + Vite frontend
├── server/          # Express + Mongoose REST API
├── .gitignore
└── README.md

## Screenshots

### Dark Mode
![TaskFlow Dark Mode](screenshots/dark-mode.png)

### Light Mode
![TaskFlow Light Mode](screenshots/light-mode.png)


## Application Architecture

TaskFlow follows a decoupled client-server architecture:

- **Frontend (`client/`):** React (Vite) single-page application organized into reusable UI components (`StatsBar`, `TaskCard`, `TaskForm`, `Drawer`, `ConfirmModal`, `Toast`) and a dedicated API service layer (`src/api/tasks.js` using `axios`).
- **Backend (`server/`):** Node.js and Express REST API structured into clear layers:
  - `routes/taskRoutes.js` — maps HTTP endpoints to controller handlers
  - `controllers/taskController.js` — handles CRUD logic, filtering, and request handling
  - `models/Task.js` — Mongoose schema defining fields, enums (`Pending`, `In Progress`, `Completed`; `Low`, `Medium`, `High`), defaults, and character limits
  - `config/db.js` — MongoDB connection setup
  - `middleware/errorHandler.js` — centralized error handling
- **Database:** Local MongoDB instance persisting task documents.

## Testing and Known Limitations

### Tested Workflows
- **CRUD:** Creating tasks with all fields and title-only defaults (`Pending`, `Medium`, blank description, unset deadline); blocking empty/whitespace-only titles; editing all fields and verifying persistence after refresh; toggling completion status and verifying live counters; deleting via confirmation modal (confirm and cancel).
- **Search and Filtering:** Case-insensitive partial title search; empty-result state and clearing search; filtering by each status and priority individually and combined; resetting with `"All"`; confirming dashboard counts update after create/edit operations.
- **Views:** Switching between List and Board views; verifying Board groups tasks into `Pending`, `In Progress`, and `Completed`; moving tasks via inline status controls and verifying column/stat updates; refreshing while retaining usability.
- **Error Handling:** Rejecting invalid/whitespace-only and overlong fields; hitting `/api/tasks/not-an-id` returns `400` (`"Invalid task ID format"`); requesting a nonexistent valid `ObjectId` returns `404` (`"Task not found"`); disconnecting the API/network displays a failed-operation error; validation errors keep the form open without losing entered values.

### Known Limitations
- **No user authentication:** All tasks reside in a single shared workspace without login/JWT isolation.
- **Local database setup:** Configured for a local MongoDB instance (`127.0.0.1:27017`) rather than a hosted cloud database.
- **No drag-and-drop on Board view:** Status changes are performed via the inline card dropdown or edit drawer rather than dragging cards between columns.
- **No automated test suite:** Workflows were verified manually end-to-end.
- **Pending hardening items identified during AI review:** Partial `PUT` updates clearing omitted deadlines, escaping regex characters in search queries, distinguishing `CastError` fields in `errorHandler.js`, and tightening backdrop click/focus restoration in `Drawer.jsx`.

## Code0 Usage Experience

I installed and configured the **Code0 / CodeZero AI IDE** VS Code extension (`frigga.code0`) connected via the GitHub Copilot CLI (`@github/copilot`) to perform targeted code reviews, schema validation checks, and test planning on the `TaskFlow` repository.

### 1. Backend Controller Review (`server/controllers/taskController.js`)
- **How Code0 helped:** Traced `taskController.js` against its routes and model constraints and flagged six concrete risks—most notably partial `PUT` updates overwriting omitted `deadline` values with `null`, unescaped regex input in title search (`[` causing regex errors), missing `req.body` null-object guards before destructuring, unvalidated status/priority filter query values, and generic `CastError` handling for invalid dates.
- **What I independently verified:** Inspected the flagged lines in `taskController.js` and `errorHandler.js`, and confirmed invalid task IDs already return `400` via `CastError` while invalid date strings share that same generic error message.
- **Final outcome:** Documented these edge cases as known hardening items and prioritized them for follow-up improvements without breaking existing CRUD behavior.

### 2. Schema and Frontend Alignment Audit (`server/models/Task.js`)
- **How Code0 helped:** Cross-checked all Mongoose schema fields, enums, defaults, and character limits (`title` max 120, `description` max 1000, `status` default `Pending`, `priority` default `Medium`, `deadline` default `null`) against the React frontend form.
- **What I independently verified:** Confirmed every field constraint matched between `Task.js` and `TaskForm.jsx`, and noted Code0's recommendation to add explicit controller-level whitespace trimming/rejection for predictability.
- **Final outcome:** Verified full frontend-to-backend schema consistency with no blocking mismatches.

### 3. Error Middleware Audit (`server/middleware/errorHandler.js`)
- **How Code0 helped:** Recommended preserving explicit `err.statusCode || err.status` values (400–599), removing the unsafe `res.statusCode` default fallback in favor of `500`, distinguishing `_id` vs. `deadline` `CastError` messages, handling Express malformed JSON `SyntaxError` (`400`) and Mongoose duplicate-key `11000` (`409`) errors, standardizing validation payloads, and suppressing stack traces/debug logs in production.
- **What I independently verified:** Reviewed `errorHandler.js` and verified how errors are currently mapped to HTTP status codes and JSON messages.
- **Final outcome:** Captured a clear error-handling hardening roadmap aligned with production REST API best practices.

### 4. Accessibility & Focus Review (`client/src/components/Drawer.jsx`)
- **How Code0 helped:** Audited `Drawer.jsx` and its CSS/dialog behavior, confirming native `showModal()` focus trapping and `Escape` handling are in place, while identifying three subtle improvements: linking the dialog to the `<h2>` via `aria-labelledby`, narrowing backdrop click detection using `getBoundingClientRect()` so interior blank clicks do not close the drawer, safely checking `opener` connectedness before restoring focus, and adding `aria-describedby`/live regions for validation errors.
- **What I independently verified:** Tested opening/closing the drawer via keyboard (`Esc`, `Tab`) and backdrop click in the browser to confirm existing keyboard paths remain accessible.
- **Final outcome:** Verified core accessibility works cleanly and logged the backdrop-boundary and `aria-labelledby` refinements.

### 5. Manual Test Checklist Generation
- **How Code0 helped:** Generated a concise, structured manual test checklist covering CRUD operations, case-insensitive search and combined filters, List/Board view switching, and negative error cases (invalid ID, nonexistent ID, network failure, and preserving form state on validation errors).
- **What I independently verified:** Executed the checklist against the running local frontend, Express API, and MongoDB instance to verify each workflow and error path.
- **Final outcome:** Incorporated the verified workflows into the **Testing and Known Limitations** section of this README.