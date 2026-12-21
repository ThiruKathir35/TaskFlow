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