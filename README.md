# PulseWorks

An AI-powered team workspace for managing tasks, projects, documents and team communication, featuring real-time updates and role-based access.

**Live Demo:** https://pulse-work-ai-phi.vercel.app  
**API:** https://pulsework-ai-awt3.onrender.com

> The backend runs on Render's free tier, so the first request after a period of inactivity can take about 50 seconds.

## Screenshots

### Landing Page
<img width="1880" height="888" alt="Landing page" src="https://github.com/user-attachments/assets/bbf59725-a271-4750-88ae-601a83eb30a7" />

### Login
<img width="1908" height="877" alt="Login" src="https://github.com/user-attachments/assets/700ebf24-e7c1-423e-955f-601bb91a9dfa" />

### Dashboard
<img width="1887" height="895" alt="Dashboard" src="https://github.com/user-attachments/assets/543e048b-532b-4123-9bde-f8b742360ffb" />

### Task Board
<img width="1898" height="890" alt="Task board" src="https://github.com/user-attachments/assets/4829a81e-1991-4cd9-a340-c37818a65b2b" />

### Teams
<img width="1886" height="898" alt="Teams" src="https://github.com/user-attachments/assets/57bbff8d-b12d-4828-b078-6251f384e1ac" />

### Documents
<img width="1913" height="898" alt="Documents" src="https://github.com/user-attachments/assets/255a610d-cf29-44cb-9f1a-b31af1d271ae" />

### Team Chat
<img width="1883" height="904" alt="Team chat" src="https://github.com/user-attachments/assets/e4d7e42b-54f9-40de-8f89-5ff12341bce6" />

### AI Assistance
<img width="1908" height="901" alt="AI assistance" src="https://github.com/user-attachments/assets/f0cebceb-8c39-4213-a4fe-d3b29519e88e" />

### Account Lockout
<img width="1907" height="890" alt="Account lockout" src="https://github.com/user-attachments/assets/07892a08-688d-4fd8-aefd-d0082fcd7dfe" />

## Features

- **Task Management:** Create, assign, edit and delete tasks with priorities, statuses and due dates. Includes board and list views.
- **Projects & Teams:** Admins can create teams, while managers can add members and manage projects.
- **Document Management:** Upload PDF, Word, Excel and image files (up to 10 MB) to projects. Files are stored on Cloudinary.
- **AI Assistance:** Gemini-powered AI for task summarization and answering questions based on uploaded documents.
- **Real-Time Team Chat:** Team-based messaging with online presence.
- **Live Notifications:** Socket.IO notifications for task creation, document uploads and team membership updates.
- **Role-Based Access Control:** Company-level roles (admin, employee) and team-level roles (manager, member).
- **Dashboard & Analytics:** Track open, in-progress, overdue and completed tasks, along with overall progress and priority breakdowns.

## Security

- JWT access tokens (15 min) and refresh tokens in an httpOnly cookie, with rotation and reuse detection.
- Passwords hashed using bcrypt.
- **Account Lockout:** Five failed login attempts lock an account for 15 minutes. The account unlocks automatically, and a password reset also clears the lock.
- IP-based rate limiting on authentication routes.
- Helmet security headers and CORS restricted to the frontend URL.
- Input validation using Zod.
- Every Socket.IO connection is authenticated, and team membership is checked in the database for each chat message.

## Logging

Winston and Morgan provide structured logging to the console and log files.

- `server/logs/combined.log` – All events, including logins, lockouts, task and team changes, uploads and HTTP requests.
- `server/logs/error.log` – Errors with stack traces.

## Tech Stack

| Layer | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS, shadcn/ui, Socket.IO Client |
| Backend | Node.js, Express, Socket.IO |
| Database | MongoDB Atlas, Mongoose |
| AI Integration | Google Gemini API |
| File Storage | Cloudinary, Multer |
| Validation | Zod |
| Authentication | JWT, bcrypt |
| Logging | Winston, Morgan |
| Deployment | Docker, Render, Vercel |

## Project Structure

```text
PulseWork-AI/
├── src/                  # React frontend
├── server/
│   ├── middleware/       # Authentication and permission checks
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── utils/            # Logger, tokens and validators
│   ├── socket.js         # Socket.IO setup and rooms
│   ├── index.js          # Server entry point
│   └── Dockerfile
├── postman/              # API testing collection
├── public/               # Static assets
├── package.json
├── vite.config.js
└── docker-compose.yml
```

## Run Locally

### Prerequisites

- Node.js 22+
- MongoDB Atlas account
- Cloudinary account
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/SakthiSreya/PulseWork-AI.git
cd PulseWork-AI
```

### 2. Install Dependencies

Install frontend dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory and configure the required environment variables.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

Configure any additional environment variables required by your local setup.

### 4. Start the Backend

From the `server` directory:

```bash
npm run dev
```

### 5. Start the Frontend

Open a new terminal in the project root:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

---

## Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **File Storage:** Cloudinary
