import { Router, Request, Response } from "express";
import { twilioService } from "../services/twilioService";
import { CallRequest, CallListOptions } from "../types/twilio.types";
import { logger } from "../utils/logger";

const router = Router();

// Make a new call
router.post(
  "/make",
  async (req: Request<{}, {}, CallRequest>, res: Response): Promise<void> => {
    try {
      const { to, from } = req.body;

      if (!to) {
        logger.warn("Call attempt without phone number", { body: req.body });
        res.status(400).json({ error: "Phone number is required" });
        return;
      }

      logger.info("Initiating call", { to, from });
      const call = await twilioService.makeCall({ to, from });
      logger.info("Call initiated successfully", {
        callSid: call.sid,
        to,
        from,
      });
      res.json(call);
    } catch (error) {
      logger.error("Failed to make call", error as Error, {
        to: req.body.to,
        from: req.body.from,
      });
      res.status(500).json({ error: "Failed to make call" });
    }
  },
);

// Get all calls with optional filtering
router.get("/", async (req: Request, res: Response): Promise<void> => {
  try {
    // Parse query parameters for filtering
    const options: CallListOptions = {};

    if (req.query.to) options.to = req.query.to as string;
    if (req.query.from) options.from = req.query.from as string;
    if (req.query.status) options.status = req.query.status as string;
    if (req.query.limit) options.limit = parseInt(req.query.limit as string);
    if (req.query.pageSize)
      options.pageSize = parseInt(req.query.pageSize as string);

    // Parse date filters
    if (req.query.startTimeAfter) {
      options.startTimeAfter = new Date(req.query.startTimeAfter as string);
    }
    if (req.query.startTimeBefore) {
      options.startTimeBefore = new Date(req.query.startTimeBefore as string);
    }

    logger.debug("Fetching calls with filters", { options });
    const calls = await twilioService.getCalls(options);
    logger.info("Calls fetched successfully", {
      count: calls.length,
      filters: options,
    });
    res.json(calls);
  } catch (error) {
    logger.error("Failed to fetch calls", error as Error);
    res.status(500).json({ error: "Failed to fetch calls" });
  }
});

// Get specific call
router.get("/:callSid", async (req: Request, res: Response): Promise<void> => {
  try {
    const { callSid } = req.params;
    logger.debug("Fetching call details", { callSid });
    const call = await twilioService.getCall(callSid);

    if (!call) {
      logger.warn("Call not found", { callSid });
      res.status(404).json({ error: "Call not found" });
      return;
    }

    logger.info("Call details fetched", { callSid });
    res.json(call);
  } catch (error) {
    logger.error("Failed to fetch call", error as Error, {
      callSid: req.params.callSid,
    });
    res.status(500).json({ error: "Failed to fetch call" });
  }
});

// Get call recording
router.get(
  "/:callSid/recording",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { callSid } = req.params;
      logger.debug("Fetching recording", { callSid });
      const recordingUrl = await twilioService.getRecording(callSid);

      if (!recordingUrl) {
        logger.warn("Recording not found", { callSid });
        res.status(404).json({ error: "Recording not found" });
        return;
      }

      logger.info("Recording URL fetched", { callSid });
      
      // Transform URI to full API URL, safely handling cases with or without file extensions
      const uriWithoutExtension = recordingUrl.includes('.') 
        ? recordingUrl.split('.')[0] 
        : recordingUrl;
      
      res.json({
        recordingUrl: `https://api.twilio.com${uriWithoutExtension}`,
      });
    } catch (error) {
      logger.error("Failed to fetch recording", error as Error, {
        callSid: req.params.callSid,
      });
      res.status(500).json({ error: "Failed to fetch recording" });
    }
  },
);

// Get call transcript
router.get(
  "/:callSid/transcript",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { callSid } = req.params;
      logger.debug("Fetching transcript", { callSid });
      const transcriptResult = await twilioService.getTranscript(callSid);

      if (!transcriptResult) {
        logger.warn("Transcript not found", { callSid });
        res.status(404).json({ error: "Transcript not found" });
        return;
      }

      logger.info("Transcript fetched", { 
        callSid, 
        textLength: transcriptResult.text?.length || 0,
        hasAdditionalFormats: !!transcriptResult.additionalFormats 
      });
      res.json({ 
        transcript: transcriptResult.text,
        additionalFormats: transcriptResult.additionalFormats 
      });
    } catch (error) {
      logger.error("Failed to fetch transcript", error as Error, {
        callSid: req.params.callSid,
      });
      res.status(500).json({ error: "Failed to fetch transcript" });
    }
  },
);

export { router as callRoutes };
