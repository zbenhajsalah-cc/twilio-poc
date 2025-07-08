export interface Call {
  sid: string;
  status: string;
  direction: string;
  from: string;
  to: string;
  dateCreated: string;
  duration?: number;
  recordingSid?: string;
  recordingUrl?: string;
  transcriptSid?: string;
  transcriptText?: string;
  transcriptStatus?: string;
}

export interface MakeCallRequest {
  to: string;
  from?: string;
}

export interface RecordingResponse {
  recordingUrl: string;
}

export interface TranscriptResponse {
  transcript: string;
}

export interface ApiError {
  error: string;
}