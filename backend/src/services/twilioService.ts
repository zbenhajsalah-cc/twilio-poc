import twilio from "twilio";
import dotenv from "dotenv";
import { CallRequest, CallRecord } from "../types/twilio.types";
import { logger } from "../utils/logger";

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

// In-memory storage for POC (replace with database in production)
const callDatabase: Map<string, CallRecord> = new Map();

export const twilioService = {
  async makeCall(request: CallRequest): Promise<CallRecord> {
    const webhookBaseUrl =
      process.env.WEBHOOK_BASE_URL || "http://localhost:3001";

    logger.info("Creating Twilio call", {
      to: request.to,
      from: request.from || twilioPhoneNumber,
      webhookBaseUrl,
    });

    const call = await client.calls.create({
      to: request.to,
      from: request.from || twilioPhoneNumber,
      url: `${webhookBaseUrl}/webhooks/twiml`,
      statusCallback: `${webhookBaseUrl}/webhooks/call-status`,
      statusCallbackEvent: ["initiated", "ringing", "answered", "completed"],
      record: true,
      recordingStatusCallback: `${webhookBaseUrl}/webhooks/recording-status`,
      transcribe: true,
      transcribeCallback: `${webhookBaseUrl}/webhooks/transcript-status`,
    });

    const callRecord: CallRecord = {
      sid: call.sid,
      status: call.status,
      direction: "outbound",
      from: call.from,
      to: call.to,
      dateCreated: call.dateCreated,
    };

    callDatabase.set(call.sid, callRecord);
    logger.info("Call created successfully", {
      callSid: call.sid,
      status: call.status,
    });
    return callRecord;
  },

  async getCalls(): Promise<CallRecord[]> {
    const calls = Array.from(callDatabase.values()).sort(
      (a, b) => b.dateCreated?.getTime() - a.dateCreated?.getTime(),
    );
    logger.debug("Retrieved calls from database", { count: calls.length });
    return calls;
  },

  async getCall(callSid: string): Promise<CallRecord | null> {
    return callDatabase.get(callSid) || null;
  },

  async getRecording(callSid: string): Promise<string | null> {
    const callRecord = callDatabase.get(callSid);
    if (!callRecord || !callRecord.recordingSid) {
      logger.debug("No recording found for call", {
        callSid,
        hasRecord: !!callRecord,
      });
      return null;
    }

    logger.info("Fetching recording from Twilio", {
      callSid,
      recordingSid: callRecord.recordingSid,
    });
    const recordings = await client.recordings(callRecord.recordingSid).fetch();
    return recordings.uri;
  },

  async getTranscript(callSid: string): Promise<string | null> {
    const callRecord = callDatabase.get(callSid);
    return callRecord?.transcriptText || null;
  },

  updateCallRecord(callSid: string, updates: Partial<CallRecord>): void {
    const existing = callDatabase.get(callSid);
    if (existing) {
      callDatabase.set(callSid, { ...existing, ...updates });
      logger.info("Call record updated", {
        callSid,
        updates: Object.keys(updates),
        newStatus: updates.status || existing.status,
      });
    } else {
      logger.warn("Attempted to update non-existent call record", { callSid });
    }
  },
};
