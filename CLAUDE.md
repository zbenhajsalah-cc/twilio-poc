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
2. **Twilio API Integration**: Uses Twilio REST API as single source of truth for call data
3. **Webhook Handling**: Express endpoints handle Twilio callbacks for real-time notifications
4. **API Proxy**: Vite proxies `/api` requests to backend during development
5. **React Router v7**: Latest routing with type-safe params
6. **Structured Logging**: Comprehensive logging with context and timing

## Twilio Integration Points

- **twilioService.ts**: Core Twilio client with API-based call management
- **callWebhooks.ts**: Handles recording and status webhooks (notifications only)
- **TwiML Response**: Dynamic XML generation for call instructions
- **API Filtering**: Support for call filtering by date, status, phone numbers

## ElevenLabs Integration

- **elevenlabsService.ts**: Handles speech-to-text transcription using ElevenLabs official SDK
- **Implementation**: Uses `@elevenlabs/elevenlabs-js` SDK with `client.speechToText.convert()` method
- **Transcription Flow**: Recording fetched from Twilio → Downloaded → Sent to ElevenLabs Scribe → Text returned
- **Model**: Uses `scribe_v1` model for high-accuracy transcription
- **Capabilities**: Supports 99 languages, up to 32 speakers, and audio event detection
- **Authentication**: Uses Twilio basic auth to download protected recordings
- **Required ENV**: `ELEVENLABS_API_KEY` must be set in `.env` file

## API Endpoints

### Call Management
- `POST /api/calls/make` - Create new call
- `GET /api/calls` - List calls with optional filtering
- `GET /api/calls/:callSid` - Get specific call details
- `GET /api/calls/:callSid/recording` - Get call recording URL
- `GET /api/calls/:callSid/transcript` - Get call transcript

### Query Parameters for /api/calls
- `to` - Filter by destination phone number
- `from` - Filter by source phone number
- `status` - Filter by call status
- `startTimeAfter` - Filter calls after date (ISO string)
- `startTimeBefore` - Filter calls before date (ISO string)
- `limit` - Maximum number of results (default: 50)

## Development Workflow

1. Start ngrok: `ngrok http 3001`
2. Update `.env` with ngrok URL
3. Run both backend and frontend dev servers
4. Test calls through the UI at http://localhost:5173

## Important Notes

- Always update `WEBHOOK_BASE_URL` in `.env` when ngrok URL changes
- Set `ELEVENLABS_API_KEY` in `.env` for transcription functionality
- Recordings are limited to 30 seconds by current TwiML configuration
- Call data persists across server restarts (stored in Twilio)
- Real call history includes all account calls, not just POC-created ones
- Transcription now uses ElevenLabs Scribe instead of Twilio's built-in transcription
- ElevenLabs supports files up to 1GB and 4.5 hours duration