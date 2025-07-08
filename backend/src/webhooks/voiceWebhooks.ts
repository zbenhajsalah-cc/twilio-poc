import { Router, Request, Response } from "express";
import twilio from "twilio";
import { logger } from "../utils/logger";

const router = Router();

// TwiML App voice request handler - handles outgoing calls from browser
router.post("/twiml-app", (req: Request, res: Response) => {
  try {
    const { To, From, CallSid } = req.body;

    logger.info("TwiML App voice request received", {
      to: To,
      from: From,
      callSid: CallSid,
    });

    const twiml = new twilio.twiml.VoiceResponse();

    if (!To) {
      twiml.say("Please provide a phone number to call.");
      res.type("text/xml");
      res.send(twiml.toString());
      return;
    }

    // Dial the requested number
    const dial = twiml.dial({
      callerId: process.env.TWILIO_PHONE_NUMBER || From,
      record: "record-from-answer",
      recordingStatusCallback: `${process.env.WEBHOOK_BASE_URL}/webhooks/recording-status`,
      recordingStatusCallbackMethod: "POST",
      recordingStatusCallbackEvent: ["completed"],
    });

    dial.number(To);

    logger.info("TwiML response generated for outgoing call", {
      to: To,
      callerId: process.env.TWILIO_PHONE_NUMBER || From,
    });

    res.type("text/xml");
    res.send(twiml.toString());
  } catch (error) {
    logger.error("Error generating TwiML for voice request", error as Error);
    
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say("An error occurred. Please try again later.");
    
    res.type("text/xml");
    res.send(twiml.toString());
  }
});

// Handle incoming calls to browser
router.post("/incoming", (req: Request, res: Response) => {
  try {
    const { To, From, CallSid } = req.body;

    logger.info("Incoming call webhook received", {
      to: To,
      from: From,
      callSid: CallSid,
    });

    const twiml = new twilio.twiml.VoiceResponse();

    // For now, we'll say the browser client is unavailable
    // In a real implementation, you'd check if the user is online
    // and use dial.client() to route to their browser
    twiml.say("The user is currently unavailable. Please try again later.");

    res.type("text/xml");
    res.send(twiml.toString());
  } catch (error) {
    logger.error("Error handling incoming call", error as Error);
    
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say("An error occurred. Please try again later.");
    
    res.type("text/xml");
    res.send(twiml.toString());
  }
});

export const voiceWebhookRoutes = router;