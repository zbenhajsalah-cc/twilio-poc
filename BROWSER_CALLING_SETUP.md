# Browser-Based Calling Setup Guide

This guide explains how to configure and use the browser-based calling feature that has been added to the Twilio POC.

## Prerequisites

1. **Twilio Account**: You need a Twilio account with Voice capabilities
2. **Twilio Phone Number**: A phone number purchased from Twilio
3. **API Credentials**: Generate these from your Twilio Console

## Configuration Steps

### 1. Create a TwiML App

1. Go to [Twilio Console > Voice > TwiML Apps](https://console.twilio.com/us1/develop/voice/manage/twiml-apps)
2. Click "Create new TwiML App"
3. Configure:
   - **Friendly Name**: "Browser Calling App"
   - **Voice Request URL**: `https://your-ngrok-url.ngrok-free.app/webhooks/voice/twiml-app`
   - **Voice Request Method**: POST
4. Save and copy the TwiML App SID

### 2. Create API Key

1. Go to [Twilio Console > API Keys](https://console.twilio.com/us1/develop/api-keys)
2. Click "Create API Key"
3. Give it a friendly name (e.g., "Browser Voice")
4. Copy the API Key SID and Secret (you won't see the secret again!)

### 3. Update Environment Variables

Add these to your backend `.env` file:

```env
# Existing variables...

# Browser calling configuration
TWILIO_API_KEY=SKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_API_SECRET=your_api_secret_here
TWILIO_TWIML_APP_SID=APxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 4. Update Webhook URL

When using ngrok, update the TwiML App webhook URL:

```bash
# Start ngrok
ngrok http 3001

# Update the WEBHOOK_BASE_URL in .env
WEBHOOK_BASE_URL=https://your-new-ngrok-url.ngrok-free.app
```

Then update the TwiML App in Twilio Console with the new webhook URL.

## Using Browser Calling

### Making Calls

1. Open the application in your browser
2. You'll see two interfaces on the Dashboard:
   - **Server-side calling** (left): Traditional server-initiated calls
   - **Browser Phone** (right): New browser-based calling
3. Wait for "Ready to call" status
4. Enter a phone number with country code (e.g., +1234567890)
5. Click the green Call button or use the dial pad
6. Allow microphone access when prompted
7. Speak directly through your browser!

### Call Features

- **Mute/Unmute**: Toggle microphone during calls
- **Hold/Resume**: Put calls on hold (basic implementation)
- **DTMF Tones**: Use dial pad during calls to send tones
- **Call Timer**: Shows call duration
- **Hang Up**: End calls at any time

### Incoming Calls (Future Enhancement)

The infrastructure supports incoming calls but requires additional setup:
1. Configure your Twilio phone number to point to `/webhooks/voice/incoming`
2. Implement user presence tracking
3. Route calls to specific browser clients

## Architecture

The browser calling feature uses:
- **Twilio Voice SDK**: WebRTC-based voice calling in the browser
- **Access Tokens**: Secure JWT tokens for authenticating browser clients
- **TwiML Apps**: Configuration for handling browser-originated calls
- **Device API**: Manages WebRTC connections and call state

## Troubleshooting

### "Failed to initialize voice client"
- Check that all environment variables are set correctly
- Verify API Key and Secret are valid
- Ensure TwiML App SID is correct

### No audio during calls
- Check browser microphone permissions
- Verify firewall allows WebRTC traffic
- Try a different browser (Chrome/Firefox work best)

### Calls fail immediately
- Verify ngrok is running and URL is updated
- Check TwiML App webhook URL matches your ngrok URL
- Look at backend logs for specific errors

## Security Notes

- Access tokens expire after 1 hour by default
- Each browser client gets a unique identity
- In production, tie identities to authenticated users
- Implement proper rate limiting on token generation