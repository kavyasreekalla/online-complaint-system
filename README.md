# Online Complaint Registration and Management System

A full-stack MERN application that streamlines the process of submitting, tracking, and resolving complaints. Citizens can register complaints and track their progress in real time, while agents manage and resolve complaints assigned to them through an intelligent routing system.

## Live Demo

- **Frontend:** https://complaint-system-client.onrender.com
- **Backend API:** https://online-complaint-system-m5sq.onrender.com

> Note: The backend is hosted on Render's free tier, which spins down after periods of inactivity. The first request after idle time may take 30–60 seconds to respond while the server wakes up.

## Features

- **Role-based access control** — Citizen, Agent, and Admin roles with distinct permissions
- **Secure authentication** — JWT-based auth with bcrypt password hashing
- **Complaint submission and tracking** — Citizens can submit complaints and track status in real time
- **Intelligent complaint routing** — New complaints are automatically assigned to the agent with the fewest currently open (pending/in-progress) complaints, balancing workload across agents
- **Status management** — Agents can update complaint status (pending → in-progress → resolved)
- **In-app notifications** — Users are notified when their complaint's status changes

## Tech Stack

- **Frontend:** React (Vite)
- **Backend:** Node.js, Express
- **Database:** MongoDB (Atlas)
- **Authentication:** JWT, bcrypt

## Project Structure

```
complaint-system/
├── client/          # React frontend
└── server/
    └── src/
        ├── config/       # Database connection
        ├── controllers/  # Route logic
        ├── middleware/   # Auth & role guards
        ├── models/       # Mongoose schemas
        ├── routes/       # API routes
        └── utils/        # Agent assignment logic
```

## Environment Variables

**server/.env**
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

**client/.env**
```
VITE_API_URL=http://localhost:5000/api
```

## Running Locally

```bash
# Backend
cd server
npm install
npm run dev

# Frontend (in a separate terminal)
cd client
npm install
npm run dev
```

## Data Model Overview

- **User** — name, email, password (hashed), role (citizen / agent / admin)
- **Complaint** — title, description, category, status, priority, assignedAgent, createdBy, timestamps
- **Notification** — user, message, read status, timestamp

## Complaint Assignment Logic

When a new complaint is created, the system queries all users with the `agent` role and counts each agent's currently open complaints (status: `pending` or `in-progress`). The complaint is assigned to the agent with the fewest open complaints. In the event of a tie, the agent with the earliest-registered account is selected.

## Known Limitations / Future Enhancements

- **Admin dashboard:** The `admin` role exists in the data model and has elevated backend permissions (can view all complaints), but a dedicated admin management UI — user management, manual complaint reassignment, and system-wide analytics — has not yet been built and is planned as a future enhancement.
- **Cold start delay:** As noted above, the free-tier backend hosting introduces a brief delay on the first request after inactivity.

## Team

- Kavya Sree Kalla (Team Lead)
- Thokala Manoj
- Sri Varshini Sattinedi
- Seshareddy Gari Kundana Reddy
- Laharika Manchina
