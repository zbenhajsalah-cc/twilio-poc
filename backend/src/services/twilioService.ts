import twilio from 'twilio';
import { CallRequest, CallRecord } from '../types/twilio.types';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

if (!accountSid || !authToken || !twilioPhoneNumber) {
  throw new Error('Twilio credentials are not properly configured');
}

const client = twilio(accountSid, authToken);

// In-memory storage for POC (replace with database in production)
const callDatabase: Map<string, CallRecord> = new Map();

export const twilioService = {
  async makeCall(request: CallRequest): Promise<CallRecord> {
    const webhookBaseUrl = process.env.WEBHOOK_BASE_URL || 'http://localhost:3001';
    
    const call = await client.calls.create({
      to: request.to,
      from: request.from || twilioPhoneNumber,
      url: `${webhookBaseUrl}/webhooks/twiml`,
      statusCallback: `${webhookBaseUrl}/webhooks/call-status`,
      statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
      record: true,
      recordingStatusCallback: `${webhookBaseUrl}/webhooks/recording-status`,
      transcribe: true,
      transcribeCallback: `${webhookBaseUrl}/webhooks/transcript-status`
    });

    const callRecord: CallRecord = {
      sid: call.sid,
      status: call.status,
      direction: 'outbound',
      from: call.from,
      to: call.to,
      dateCreated: call.dateCreated
    };

    callDatabase.set(call.sid, callRecord);
    return callRecord;
  },

  async getCalls(): Promise<CallRecord[]> {
    return Array.from(callDatabase.values()).sort((a, b) => 
      b.dateCreated.getTime() - a.dateCreated.getTime()
    );
  },

  async getCall(callSid: string): Promise<CallRecord | null> {
    return callDatabase.get(callSid) || null;
  },

  async getRecording(callSid: string): Promise<string | null> {
    const callRecord = callDatabase.get(callSid);
    if (!callRecord || !callRecord.recordingSid) {
      return null;
    }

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
    }
  }
};