# NoteFlow - Notes Management App

A full-stack MERN notes management application built during internship at 10Pearls Pakistan.

## Tech Stack

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, Passport.js (Google OAuth), Pino Logger, Upstash Redis

**Frontend:** React.js, Vite, TailwindCSS, DaisyUI, React Query, Quill Editor, Lucide Icons

## Features

- User Authentication (JWT + Google OAuth)
- Create, Read, Update, Delete Notes
- Rich Text Editor with Quill
- PDF Export
- Pin/Unpin Notes
- Search Notes
- User Profile Management
- Rate Limiting with Upstash Redis
- Structured Logging with Pino
- Global Error Handling

## Testing

- Backend: 20 unit tests with Mocha/Chai
- Frontend: 40 unit tests with Vitest

## Code Quality

- SonarQube Cloud integration
- GitHub Actions CI/CD pipeline

## Git Workflow

- Feature branching strategy
- PRs to develop branch
- Never push directly to main or develop

## Setup

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

### Backend `.env`
```
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
NODE_ENV=development
LOG_LEVEL=info
CLIENT_URL=http://localhost:5173
UPSTASH_REDIS_REST_URL=your_upstash_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_token
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/oauth/google/callback
```