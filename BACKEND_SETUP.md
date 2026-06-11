# Database Setup Guide

## Overview

Your Chatbot Generator Studio now includes a Node.js/Express backend with SQLite database for user authentication and chatbot storage.

## Architecture

```
Backend:
- Express.js (REST API)
- SQLite (Database)
- bcryptjs (Password hashing)

Frontend:
- React with TypeScript
- Communicates with backend via HTTP requests
```

## Getting Started

### 1. Install Dependencies

First, install frontend dependencies:
```bash
npm install
```

Then, install backend dependencies:
```bash
cd server
npm install
cd ..
```

Or use the convenience script:
```bash
npm run setup
```

### 2. Start the Backend Server

In a terminal, navigate to the backend and start the development server:
```bash
cd server
npm run dev
```

The server will run on `http://localhost:5000`

You should see:
```
Connected to SQLite database
Users table initialized
Chatbots table initialized
Server running on http://localhost:5000
```

### 3. Start the Frontend

In another terminal, start the Vite dev server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

### 4. Run Both Simultaneously (Optional)

You can run both servers with one command:
```bash
npm run dev:all
```

This requires the `concurrently` package (already configured).

## API Endpoints

### Authentication

**POST /api/auth/signup**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "password123"
}
```

Response:
```json
{
  "id": "1",
  "email": "user@example.com",
  "name": "John Doe",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

**POST /api/auth/login**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response: Same as signup response

### Chatbots

**GET /api/chatbots/:userId**
Returns all chatbots for a user

**POST /api/chatbots**
Create or update a chatbot:
```json
{
  "userId": "1",
  "id": "optional_existing_chatbot_id",
  "name": "My Chatbot",
  "config": { /* chatbot configuration */ }
}
```

**DELETE /api/chatbots/:chatbotId**
Delete a chatbot

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password TEXT NOT NULL,  -- hashed with bcryptjs
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Chatbots Table
```sql
CREATE TABLE chatbots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER NOT NULL,
  name TEXT NOT NULL,
  config TEXT NOT NULL,  -- stored as JSON string
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
)
```

## Database File Location

The SQLite database is stored at: `server/db/chatbot.db`

This file is automatically created on first run and persists between sessions.

## Troubleshooting

### "Cannot connect to server" Error

Make sure:
1. Backend server is running (`npm run dev` in server folder)
2. Server is accessible at `http://localhost:5000`
3. Check browser console for CORS errors

### Database Issues

To reset the database and start fresh:
1. Stop the server
2. Delete `server/db/chatbot.db`
3. Restart the server

The database will be automatically recreated with schema.

### Port Already in Use

If port 5000 is busy, change it in `server/server.ts`:
```typescript
const PORT = process.env.PORT || 5000;  // Change 5000 to another port
```

## Production Deployment

For production, consider:
1. Using a more robust database (PostgreSQL)
2. Adding JWT authentication tokens
3. Implementing rate limiting
4. Using environment variables for sensitive config
5. Running behind a reverse proxy (nginx)
6. Using process manager (PM2)

See the `server/.env.example` file for configuration options.

## Security Notes

- Passwords are hashed using bcryptjs with salt rounds of 10
- CORS is enabled for localhost development; configure for production
- No input validation beyond basic type checking; consider using libraries like joi
- Add rate limiting and DDoS protection for production
