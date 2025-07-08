# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Twilio Voice POC demonstrating phone call capabilities, recording, and transcription features. The project uses TypeScript for both frontend and backend.

## Project Structure

```
twilio-poc/
├── backend/          # Express/TypeScript API server
│   └── src/
│       ├── routes/   # API endpoints
│       ├── services/ # Twilio integration
│       ├── webhooks/ # Twilio webhook handlers
│       └── types/    # TypeScript types
└── frontend/         # React/TypeScript with Vite
    └── src/
        ├── components/ # Reusable UI components
        ├── pages/      # Route pages
        ├── services/   # API client
        └── types/      # TypeScript types
```

## Common Commands

### Backend
```bash
cd backend
npm install          # Install dependencies
npm run dev         # Start development server (port 3001)
npm run build       # Build for production
npm run lint        # Run ESLint
```

### Frontend
```bash
cd frontend
npm install          # Install dependencies
npm run dev         # Start development server (port 5173)
npm run build       # Build for production
npm run lint        # Run ESLint
```

## Key Architecture Decisions

1. **TypeScript**: Both projects use strict TypeScript configuration for type safety
2. **In-Memory Storage**: POC uses Map for data storage (no database)
3. **Webhook Handling**: Express endpoints handle Twilio callbacks for status updates
4. **API Proxy**: Vite proxies `/api` requests to backend during development
5. **React Router v7**: Latest routing with type-safe params

## Twilio Integration Points

- **twilioService.ts**: Core Twilio client and call management
- **callWebhooks.ts**: Handles recording, transcript, and status webhooks
- **TwiML Response**: Dynamic XML generation for call instructions

## Development Workflow

1. Start ngrok: `ngrok http 3001`
2. Update `.env` with ngrok URL
3. Run both backend and frontend dev servers
4. Test calls through the UI at http://localhost:5173

## Important Notes

- Always update `WEBHOOK_BASE_URL` in `.env` when ngrok URL changes
- Transcripts are limited to 2-minute recordings
- Call data is lost on server restart (in-memory storage)