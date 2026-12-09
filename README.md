# PulseWorks

A team workspace for tasks, projects, documents and chat, with real-time updates and role-based access.

**Live demo:** https://pulseworkai.vercel.app
**API:** https://pulsework-ai-awt3.onrender.com

> The backend runs on Render's free tier, so the first request after a period of inactivity can take about 50 seconds.

## Screenshots

### Landing page
<img width="1880" height="888" alt="Landing page" src="https://github.com/user-attachments/assets/bbf59725-a271-4750-88ae-601a83eb30a7" />

### Login
<img width="1908" height="877" alt="Login" src="https://github.com/user-attachments/assets/700ebf24-e7c1-423e-955f-601bb91a9dfa" />

### Dashboard
<img width="1887" height="902" alt="Dashboard" src="https://github.com/user-attachments/assets/be72ba00-a64e-4062-9115-ffd87e3ef8fb" />

### Task board
<img width="1909" height="891" alt="Task board" src="https://github.com/user-attachments/assets/b0e1a5f6-2d9f-45a5-87f5-d9911f143373" />

### Teams
<img width="1875" height="897" alt="Teams" src="https://github.com/user-attachments/assets/91f335a9-3dd6-4b9c-aef6-7bd74c35588c" />

### Documents
<img width="1909" height="897" alt="Documents" src="https://github.com/user-attachments/assets/b4920b51-105a-4cd4-9a5f-328308c9f55d" />

### Team chat
<img width="1882" height="900" alt="Team chat" src="https://github.com/user-attachments/assets/d7008ed0-c398-43b7-ae35-1c6c416493a7" />

### Account lockout
<img width="1907" height="890" alt="Account lockout" src="https://github.com/user-attachments/assets/07892a08-688d-4fd8-aefd-d0082fcd7dfe" />

## Features

- **Tasks:** create, assign, edit and delete tasks with priority, status and due date. Board view and list view.
- **Projects and teams:** admins create teams, managers add members and create projects.
- **Documents:** upload PDF, Word, Excel and images (up to 10 MB) to a project. Files are stored on Cloudinary.
- **Team chat:** real-time chat per team, with an online-now list.
- **Live notifications:** Socket.IO toasts when someone creates a task, uploads a file, or adds you to a team.
- **Role-based access:** company roles (admin, employee) and team roles (manager, member).
- **Dashboard:** open, in-progress, overdue and completed counts, overall progress and priority breakdown.

## Security

- JWT access tokens (15 min) and refresh tokens in an httpOnly cookie, with rotation and reuse detection.
- Passwords hashed with bcrypt.
- **Account lockout:** 5 failed logins lock the account for 15 minutes. It unlocks automatically, and a password reset also clears the lock.
- IP rate limiting on auth routes.
- Helmet security headers and CORS restricted to the frontend URL.
- Input validation with Zod.
- Every Socket.IO connection is authenticated, and team membership is checked in the database on each chat message.

## Logging

Winston and Morgan write structured logs to the console and to files.

- `server/logs/combined.log`: all events (logins, lockouts, task and team changes, uploads, HTTP requests)
- `server/logs/error.log`: errors only, with stack traces

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS, shadcn/ui, socket.io-client |
| Backend | Node.js, Express, Socket.IO |
| Database | MongoDB Atlas with Mongoose |
| Storage | Cloudinary, Multer |
| Logging | Winston, Morgan |
| Deployment | Docker, Render (backend), Vercel (frontend) |

## Project structure

```
pulseworks-ai/
├── src/                  # React frontend
├── server/
│   ├── middleware/       # auth and permission checks
│   ├── models/           # Mongoose models
│   ├── routes/           # auth, tasks, teams, projects, documents, users, messages
│   ├── utils/            # logger, tokens, validators
│   ├── socket.js         # Socket.IO setup and rooms
│   ├── index.js          # server entry
│   └── Dockerfile
└── docker-compose.yml
```

## Run locally

**Requirements:** Node.js 22+, a MongoDB Atlas database, a Cloudinary account.

```bash
git clone https://github.com/SakthiSreya/PulseWork-A
