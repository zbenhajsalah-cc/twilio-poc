import twilio from "twilio";
import dotenv from "dotenv";
import {
  CallRequest,
  CallRecord,
  CallListOptions,
} from "../types/twilio.types";
import { logger } from "../utils/logger";
import { elevenlabsService } from "./elevenlabsService";

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

if (!accountSid || !authToken || !twilioPhoneNumber) {
  logger.error("Twilio credentials missing", undefined, {
    hasAccountSid: !!accountSid,
    hasAuthToken: !!authToken,
    hasPhoneNumber: !!twilioPhoneNumber,
  });
  throw new Error("Twilio credentials are not properly configured");
}

logger.info("Twilio client initialized", {
  accountSid: accountSid.substring(0, 10) + "...",
  phoneNumber: twilioPhoneNumber,
});

const client = twilio(accountSid, authToken);

// Helper function to convert Twilio call instance to our CallRecord interface
function twilioCallToRecord(call: any): CallRecord {
  return {
    sid: call.sid,
    status: call.status,
    direction: call.direction,
    from: call.from,
    to: call.to,
    dateCreated: new Date(call.dateCreated),
    dateUpdated: call.dateUpdated ? new Date(call.dateUpdated) : undefined,
    startTime: call.startTime ? new Date(call.startTime) : undefined,
    endTime: call.endTime ? new Date(call.endTime) : undefined,
    duration: call.duration ? parseInt(call.duration) : undefined,
    price: call.price || undefined,
    priceUnit: call.priceUnit || undefined,
  };
}

export const twilioService = {
  async makeCall(request: CallRequest): Promise<CallRecord> {
    const webhookBaseUrl =
      process.env.WEBHOOK_BASE_URL || "http://localhost:3001";

    logger.info("Creating Twilio call", {
      to: request.to,
      from: request.from || twilioPhoneNumber,
      webhookBaseUrl,
      twimlUrl: `${webhookBaseUrl}/webhooks/twiml`,
    });

    // Log warning if using localhost (won't work with Twilio)
    if (webhookBaseUrl.includes('localhost')) {
      logger.warn("Using localhost webhook URL - Twilio won't be able to reach this. Please use ngrok and set WEBHOOK_BASE_URL");
    }

    const call = await client.calls.create({
      to: request.to,
      from: request.from || twilioPhoneNumber,
      url: `${webhookBaseUrl}/webhooks/twiml`,
      statusCallback: `${webhookBaseUrl}/webhooks/call-status`,
      statusCallbackEvent: ["initiated", "ringing", "answered", "completed"],
      // Note: Recording and transcription handled via TwiML <Record> verb instead of call-level recording
    });

    const callRecord = twilioCallToRecord(call);
    logger.info("Call created successfully", {
      callSid: call.sid,
      status: call.status,
    });
    return callRecord;
  },

  async getCalls(options?: CallListOptions): Promise<CallRecord[]> {
    logger.debug("Fetching calls from Twilio API", { options });

    const listOptions: any = {
      limit: options?.limit || 50,
      pageSize: options?.pageSize || 50,
    };

    // Add filters if provided
    if (options?.to) listOptions.to = options.to;
    if (options?.from) listOptions.from = options.from;
    if (options?.status) listOptions.status = options.status;
    if (options?.startTimeAfter)
      listOptions.startTimeAfter = options.startTimeAfter;
    if (options?.startTimeBefore)
      listOptions.startTimeBefore = options.startTimeBefore;
    if (options?.parentCallSid)
      listOptions.parentCallSid = options.parentCallSid;

    const calls = await client.calls.list(listOptions);
    const callRecords = calls.map(twilioCallToRecord);

    logger.info("Calls fetched successfully from Twilio API", {
      count: callRecords.length,
      filters: options,
    });

    return callRecords;
  },

  async getCall(callSid: string): Promise<CallRecord | null> {
    try {
      logger.debug("Fetching call from Twilio API", { callSid });
      const call = await client.calls(callSid).fetch();
      return twilioCallToRecord(call);
    } catch (error: any) {
      if (error.status === 404) {
        logger.warn("Call not found in Twilio API", { callSid });
        return null;
      }
      logger.error("Error fetching call from Twilio API", error, { callSid });
      throw error;
    }
  },

  async getRecording(callSid: string): Promise<string | null> {
    try {
      logger.info("Fetching recordings for call from Twilio API", { callSid });

      // Get all recordings for this call
      const recordings = await client.recordings.list({ callSid, limit: 20 });

      if (recordings.length === 0) {
        logger.debug("No recordings found for call", { callSid });
        return null;
      }

      // Return the first recording URL (or could be the most recent)
      const recording = recordings[0];
      logger.info("Recording found", {
        callSid,
        recordingSid: recording.sid,
        status: recording.status,
      });

      return recording.uri;
    } catch (error: any) {
      logger.error("Error fetching recordings from Twilio API", error, {
        callSid,
      });
      return null;
    }
  },

  async getTranscript(callSid: string): Promise<{ text: string | null; additionalFormats?: any } | null> {
    try {
      logger.info("Fetching transcript for call using ElevenLabs", { callSid });

      // First get recordings for this call
      const recordings = await client.recordings.list({ callSid });

      if (recordings.length === 0) {
        logger.debug("No recordings found for transcription", { callSid });
        return null;
      }

      // Get the first recording
      const recording = recordings[0];
      logger.info("Recording found for transcription", {
        callSid,
        recordingSid: recording.sid,
        status: recording.status,
        duration: recording.duration,
      });

      // Construct the full recording URL (MP3 format)
      const recordingUrl = `https://api.twilio.com${recording.uri.replace('.json', '.mp3')}`;
      
      logger.debug("Constructed recording URL for ElevenLabs transcription", {
        callSid,
        recordingSid: recording.sid,
        recordingUrl,
      });

      // Create basic auth token for Twilio API
      const basicAuthToken = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
      
      // Use ElevenLabs to transcribe the recording
      const transcriptResult = await elevenlabsService.transcribeAudioFromUrl(recordingUrl, basicAuthToken);

      if (!transcriptResult || !transcriptResult.text) {
        logger.warn("ElevenLabs transcription returned null", { callSid });
        return null;
      }

      logger.info("Transcription completed via ElevenLabs", {
        callSid,
        recordingSid: recording.sid,
        transcriptLength: transcriptResult.text.length,
        hasAdditionalFormats: !!transcriptResult.additionalFormats,
      });

      return transcriptResult;
    } catch (error: any) {
      logger.error("Error transcribing call with ElevenLabs", error, {
        callSid,
      });
      return null;
    }
  },

  // This method is now mainly for webhook updates, but data is stored in Twilio
  updateCallRecord(callSid: string, updates: Partial<CallRecord>): void {
    logger.info("Call record update notification received", {
      callSid,
      updates: Object.keys(updates),
      newStatus: updates.status,
    });
    // Note: In API-based approach, we don't store locally
    // The webhook is just for real-time notifications
  },
};
