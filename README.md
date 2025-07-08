# Twilio Voice POC

A proof of concept application demonstrating Twilio's voice capabilities including making phone calls, recording calls, and generating transcripts.

## Features

- 📞 Make outbound phone calls
- 🎙️ Automatic call recording
- 📝 Automatic call transcription
- 📊 Call history with details
- 🎵 Recording playback
- 📋 Transcript viewing and copying

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, Twilio SDK
- **Frontend**: React, TypeScript, Vite, React Router v7, Tailwind CSS
- **Development**: ESLint, Prettier

## Prerequisites

- Node.js 18+ installed
- Twilio account with:
  - Account SID
  - Auth Token
  - Phone number capable of making outbound calls
- ngrok or similar tunneling service for webhooks (development)

## Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd twilio-poc
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your Twilio credentials:
```
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
WEBHOOK_BASE_URL=https://your-ngrok-url.ngrok.io
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

### 4. Start Development Servers

Backend (in backend directory):
```bash
npm run dev
```

Frontend (in frontend directory):
```bash
npm run dev
```

### 5. Set up ngrok for webhooks

```bash
ngrok http 3001
```

Update the `WEBHOOK_BASE_URL` in your `.env` file with the ngrok URL.

## Usage

1. Open http://localhost:5173 in your browser
2. Enter a phone number with country code (e.g., +1234567890)
3. Click "Make Call"
4. The call will be recorded and transcribed automatically
5. View call details, play recordings, and read transcripts

## API Endpoints

- `POST /api/calls/make` - Initiate a new call
- `GET /api/calls` - List all calls
- `GET /api/calls/:callSid` - Get specific call details
- `GET /api/calls/:callSid/recording` - Get recording URL
- `GET /api/calls/:callSid/transcript` - Get call transcript

## Webhooks

- `/webhooks/twiml` - TwiML response for calls
- `/webhooks/call-status` - Call status updates
- `/webhooks/recording-status` - Recording completion
- `/webhooks/transcript-status` - Transcript completion

## Important Notes

- This is a POC and uses in-memory storage (data is lost on restart)
- Ensure your Twilio phone number is configured for voice calls
- Transcription is limited to recordings under 2 minutes
- Recordings and transcripts may take a few moments to process after call completion

## Security Considerations

- Never commit `.env` files with real credentials
- Use environment variables for all sensitive data
- Implement proper authentication before production use
- Consider GDPR/privacy requirements for call recordings