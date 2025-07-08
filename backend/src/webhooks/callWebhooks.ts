import { Router, Request, Response } from "express";
import dotenv from "dotenv";
import { twilioService } from "../services/twilioService";
import {
  WebhookCallStatus,
  WebhookRecordingStatus,
} from "../types/twilio.types";
import { logger } from "../utils/logger";

dotenv.config();

const router = Router();

// TwiML endpoint for outgoing calls
router.post("/twiml", (req: Request, res: Response) => {
  logger.logWebhook("TwiML Request", req.body);

  const webhookBaseUrl =
    process.env.WEBHOOK_BASE_URL || "http://localhost:3001";

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="alice">Hello! This is a test call from your Twilio POC application.</Say>
    <Pause length="1"/>
    <Say voice="alice">This call is being recorded and will be transcribed. Please leave a message after the beep.</Say>
    <Record maxLength="30" transcribe="true" transcribeCallback="${webhookBaseUrl}/webhooks/transcript-status" recordingStatusCallback="${webhookBaseUrl}/webhooks/recording-status" />
    <Say voice="alice">Thank you for your message. Goodbye!</Say>
</Response>`;

  logger.info(
    "Sending TwiML response with recording and transcription callbacks",
  );
  res.type("text/xml");
  res.send(twiml);
});

// Call status webhook
router.post(
  "/call-status",
  (req: Request<{}, {}, WebhookCallStatus>, res: Response) => {
    const { CallSid, CallStatus, CallDuration } = req.body;

    logger.logWebhook("Call Status", {
      CallSid,
      CallStatus,
      CallDuration,
      From: req.body.From,
      To: req.body.To,
    });

    // Note: With API-based approach, call status is automatically updated in Twilio
    // This webhook is now primarily for real-time notifications and logging
    twilioService.updateCallRecord(CallSid, {
      status: CallStatus,
      duration: CallDuration ? parseInt(CallDuration) : undefined,
    });

    res.sendStatus(200);
  },
);

// Recording status webhook
router.post(
  "/recording-status",
  (req: Request<{}, {}, WebhookRecordingStatus>, res: Response) => {
    const {
      CallSid,
      RecordingSid,
      RecordingUrl,
      RecordingStatus,
      RecordingDuration,
    } = req.body;

    logger.logWebhook("Recording Status", {
      CallSid,
      RecordingSid,
      RecordingStatus,
      RecordingDuration,
      RecordingUrl: RecordingUrl ? "URL present" : "No URL",
    });

    if (RecordingStatus === "completed") {
      logger.info("Recording completed - available via Twilio API", {
        CallSid,
        RecordingSid,
      });
      // Note: Recording data is now fetched directly from Twilio API when needed
      // This webhook provides real-time notification that recording is ready
    }

    res.sendStatus(200);
  },
);

// Transcript status webhook
router.post("/transcript-status", (req: Request, res: Response) => {
  const { CallSid, TranscriptionText, TranscriptionStatus, TranscriptionSid } =
    req.body;

  logger.logWebhook("Transcript Status", {
    CallSid,
    TranscriptionSid,
    TranscriptionStatus,
    TranscriptionTextLength: TranscriptionText ? TranscriptionText.length : 0,
  });

  if (TranscriptionStatus === "completed" && TranscriptionText) {
    logger.info("Transcript completed - available via Twilio API", {
      CallSid,
      TranscriptionSid,
      textLength: TranscriptionText.length,
    });
    // Note: Transcript data is now fetched directly from Twilio API when needed
    // This webhook provides real-time notification that transcription is ready
  } else if (TranscriptionStatus === "failed") {
    logger.error("Transcript failed", undefined, { CallSid, TranscriptionSid });
  }

  res.sendStatus(200);
});

export { router as webhookRoutes };
