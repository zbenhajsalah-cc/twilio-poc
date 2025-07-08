import { Call } from "@twilio/voice-sdk";

export interface TwilioCall extends Call {
  parameters: {
    CallSid: string;
    To?: string;
    From?: string;
  };
}

export type CallDirection = "inbound" | "outbound";

export interface CallState {
  isActive: boolean;
  isMuted: boolean;
  isOnHold: boolean;
  duration: number;
  direction: CallDirection;
  remoteNumber: string;
  callSid?: string;
}

export interface DeviceState {
  isInitialized: boolean;
  isRegistered: boolean;
  identity: string | null;
  error: string | null;
}