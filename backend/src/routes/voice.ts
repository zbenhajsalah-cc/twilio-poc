import { Router, Request, Response } from "express";
import twilio from "twilio";
import { logger } from "../utils/logger";

const router = Router();

// Generate Twilio Access Token for browser-based calling
router.post("/token", async (req: Request, res: Response): Promise<Response | void> => {
  try {
    const { identity } = req.body;

    if (!identity) {
      return res.status(400).json({ error: "Identity is required" });
    }

    // Validate environment variables
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const apiKey = process.env.TWILIO_API_KEY;
    const apiSecret = process.env.TWILIO_API_SECRET;
    const twimlAppSid = process.env.TWILIO_TWIML_APP_SID;

    if (!accountSid || !authToken || !apiKey || !apiSecret || !twimlAppSid) {
      logger.error("Missing required Twilio configuration", new Error("Configuration error"), {
        hasAccountSid: !!accountSid,
        hasAuthToken: !!authToken,
        hasApiKey: !!apiKey,
        hasApiSecret: !!apiSecret,
        hasTwimlAppSid: !!twimlAppSid,
      });
      return res.status(500).json({ error: "Server configuration error" });
    }

    // Create access token
    const AccessToken = twilio.jwt.AccessToken;
    const VoiceGrant = AccessToken.VoiceGrant;

    const accessToken = new AccessToken(
      accountSid,
      apiKey,
      apiSecret,
      { identity }
    );

    // Create Voice grant
    const voiceGrant = new VoiceGrant({
      outgoingApplicationSid: twimlAppSid,
      incomingAllow: true, // Allow incoming calls
    });

    // Add grant to token
    accessToken.addGrant(voiceGrant);

    // Generate JWT token
    const token = accessToken.toJwt();

    logger.info("Generated voice token", {
      identity,
      tokenLength: token.length,
    });

    res.json({
      token,
      identity,
    });
  } catch (error) {
    logger.error("Failed to generate voice token", error as Error);
    res.status(500).json({ error: "Failed to generate token" });
  }
});

export const voiceRoutes = router;