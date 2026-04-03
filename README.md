# AI Virtual Interviewer with Real-Time Feedback + Vision Intelligence

Production-ready full-stack AI interview platform with voice-based interview flow, live coaching, and vision-assisted confidence analytics.

## Stack
- Frontend: React (Vite), Tailwind CSS, Framer Motion, face-api.js, Web Speech API
- Backend: Node.js, Express, MongoDB, Mongoose, JWT
- AI: OpenAI API

## Project Structure
- client/ React app
- server/ API + business logic
- ai/prompts/ prompt templates used by backend AI service

## Environment Variables

### server/.env
PORT=5000
MONGO_URI=
JWT_SECRET=
OPENAI_API_KEY=
CLIENT_URL=http://localhost:5173

### client/.env
VITE_API_BASE_URL=http://localhost:5000/api

## Setup
1. Install dependencies
   npm install --prefix server
   npm install --prefix client
2. Configure env files using `.env.example` in client and server.
3. Run backend
   npm run dev --prefix server
4. Run frontend
   npm run dev --prefix client

## Core Endpoints
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- POST /api/interview/start
- POST /api/interview/realtime
- POST /api/interview/answer
- GET /api/interview/report/:id
- GET /api/interview/history

## Notes
- Interview runs for up to 5 turns by default.
- If OpenAI API is unavailable, backend returns deterministic fallback responses.
- Web Speech API support is browser-dependent; Chrome is recommended.
