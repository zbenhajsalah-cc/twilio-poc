import { Router, Request, Response } from 'express';
import { twilioService } from '../services/twilioService';
import { WebhookCallStatus, WebhookRecordingStatus } from '../types/twilio.types';

const router = Router();

// TwiML endpoint for outgoing calls
router.post('/twiml', (_req: Request, res: Response) => {
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="alice">Hello! This is a test call from your Twilio POC application.</Say>
    <Pause length="1"/>
    <Say voice="alice">This call is being recorded and will be transcribed. Please leave a message after the beep.</Say>
    <Record maxLength="30" transcribe="true" />
    <Say voice="alice">Thank you for your message. Goodbye!</Say>
</Response>`;

  res.type('text/xml');
  res.send(twiml);
});

// Call status webhook
router.post('/call-status', (req: Request<{}, {}, WebhookCallStatus>, res: Response) => {
  const { CallSid, CallStatus, CallDuration } = req.body;
  
  console.log(`Call ${CallSid} status: ${CallStatus}`);
  
  twilioService.updateCallRecord(CallSid, {
    status: CallStatus,
    duration: CallDuration ? parseInt(CallDuration) : undefined
  });

  res.sendStatus(200);
});

// Recording status webhook
router.post('/recording-status', (req: Request<{}, {}, WebhookRecordingStatus>, res: Response) => {
  const { CallSid, RecordingSid, RecordingUrl, RecordingStatus, RecordingDuration } = req.body;
  
  console.log(`Recording ${RecordingSid} status: ${RecordingStatus}`);
  
  if (RecordingStatus === 'completed') {
    twilioService.updateCallRecord(CallSid, {
      recordingSid: RecordingSid,
      recordingUrl: RecordingUrl,
      duration: parseInt(RecordingDuration)
    });
  }

  res.sendStatus(200);
});

// Transcript status webhook
router.post('/transcript-status', (req: Request, res: Response) => {
  const { CallSid, TranscriptionText, TranscriptionStatus, TranscriptionSid } = req.body;
  
  console.log(`Transcript ${TranscriptionSid} status: ${TranscriptionStatus}`);
  
  if (TranscriptionStatus === 'completed' && TranscriptionText) {
    twilioService.updateCallRecord(CallSid, {
      transcriptSid: TranscriptionSid,
      transcriptText: TranscriptionText,
      transcriptStatus: TranscriptionStatus
    });
  }

  res.sendStatus(200);
});

export { router as webhookRoutes };