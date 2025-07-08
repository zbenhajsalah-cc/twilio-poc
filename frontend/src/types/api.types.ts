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

export interface TranscriptWord {
  text: string;
  start: number;
  end: number;
  type: 'word' | 'spacing' | 'audio_event';
  speaker_id: string;
  logprob: number;
  characters: null;
}

export interface TranscriptSegment {
  text: string;
  words: TranscriptWord[];
}

export interface AdditionalFormat {
  requestedFormat: string;
  fileExtension: string;
  contentType: string;
  isBase64Encoded: boolean;
  content: string;
}

export interface TranscriptResponse {
  transcript: string;
  additionalFormats?: AdditionalFormat[];
}

export interface ApiError {
  error: string;
}