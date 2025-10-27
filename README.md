# CipherStudio – Browser-Based React IDE

Full-stack project: Next.js frontend with Sandpack, Express backend with MongoDB.

## Features
- File Explorer, Sandpack Editor and Live Preview
- Save/Load Local (localStorage)
- Save/Load Backend (MongoDB)
- Theme toggle (light/dark)

## Folders
- `frontend/` – Next.js (App Router) + Tailwind + Sandpack
- `backend/` – Express + Mongoose + Zod

## Setup
### Backend
1. Create `backend/.env` (see `backend/.env.example`). Example:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/cipherstudio
   ```
2. Start dev server:
   ```bash
   npm run dev
   ```

### Frontend
1. Start dev server:
   ```bash
   npm run dev
   ```
2. Open http://localhost:3000

## API
- `POST /api/projects/save` { projectId, name, files }
- `GET /api/projects/load/:projectId`

## Deployment
- Frontend: Vercel
- Backend: Render/Railway
- DB: MongoDB Atlas

