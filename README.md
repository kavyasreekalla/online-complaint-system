# Online Complaint Registration and Management System

Full MERN stack app with a React client and an Express/MongoDB server.

## Structure

- `client` - React + Vite frontend
- `server` - Node + Express backend

## Backend env

Create `server/.env` with:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

## Run locally

1. Install backend dependencies:
   - `cd server`
   - `npm install`
2. Install frontend dependencies:
   - `cd ../client`
   - `npm install`
3. Start the backend:
   - `cd server`
   - `npm run dev`
4. Start the frontend:
   - `cd client`
   - `npm run dev`

The client defaults to `http://localhost:5000/api` unless `VITE_API_URL` is set.
