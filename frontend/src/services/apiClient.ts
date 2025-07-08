import axios from 'axios';
import { Call, MakeCallRequest, RecordingResponse, TranscriptResponse } from '../types/api.types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiClient = {
  async makeCall(request: MakeCallRequest): Promise<Call> {
    const response = await api.post<Call>('/calls/make', request);
    return response.data;
  },

  async getCalls(): Promise<Call[]> {
    const response = await api.get<Call[]>('/calls');
    return response.data;
  },

  async getCall(callSid: string): Promise<Call> {
    const response = await api.get<Call>(`/calls/${callSid}`);
    return response.data;
  },

  async getRecording(callSid: string): Promise<string> {
    const response = await api.get<RecordingResponse>(`/calls/${callSid}/recording`);
    return response.data.recordingUrl;
  },

  async getTranscript(callSid: string): Promise<TranscriptResponse> {
    const response = await api.get<TranscriptResponse>(`/calls/${callSid}/transcript`);
    return response.data;
  },
};