export interface CallRequest {
  to: string;
  from?: string;
}

export interface CallResponse {
  sid: string;
  status: string;
  direction: string;
  from: string;
  to: string;
  dateCreated: Date;
}

export interface Recording {
  sid: string;
  callSid: string;
  status: string;
  duration: string;
  dateCreated: Date;
  uri: string;
}

export interface Transcript {
  sid: string;
  recordingSid: string;
  status: 'in-progress' | 'completed' | 'failed';
  transcriptionText?: string;
  dateCreated: Date;
}

export interface WebhookCallStatus {
  CallSid: string;
  CallStatus: string;
  Direction: string;
  From: string;
  To: string;
  CallDuration?: string;
  RecordingUrl?: string;
  RecordingSid?: string;
}

export interface WebhookRecordingStatus {
  RecordingSid: string;
  RecordingUrl: string;
  RecordingStatus: string;
  RecordingDuration: string;
  CallSid: string;
}

export interface CallRecord {
  sid: string;
  status: string;
  direction: string;
  from: string;
  to: string;
  dateCreated: Date;
  dateUpdated?: Date;
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  price?: string;
  priceUnit?: string;
  recordingSid?: string;
  recordingUrl?: string;
  transcriptSid?: string;
  transcriptText?: string;
  transcriptStatus?: string;
}

export interface CallListOptions {
  to?: string;
  from?: string;
  status?: string;
  startTimeAfter?: Date;
  startTimeBefore?: Date;
  parentCallSid?: string;
  limit?: number;
  pageSize?: number;
}