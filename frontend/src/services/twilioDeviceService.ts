import { Device } from "@twilio/voice-sdk";
import axios from "axios";

export interface DeviceOptions {
  onIncoming?: (call: any) => void;
  onRegistered?: () => void;
  onUnregistered?: () => void;
  onError?: (error: any) => void;
  onTokenWillExpire?: () => void;
}

class TwilioDeviceService {
  private device: Device | null = null;
  private identity: string | null = null;
  private options: DeviceOptions = {};

  async initialize(identity: string, options: DeviceOptions = {}): Promise<void> {
    try {
      this.identity = identity;
      this.options = options;

      // Get access token from backend
      const { data } = await axios.post("/api/voice/token", { identity });
      const { token } = data;

      // Create and setup device
      this.device = new Device(token, {
        edge: "sydney", // Use closest edge location
      });

      // Set up event listeners
      this.setupEventListeners();

      // Register device
      await this.device.register();
    } catch (error) {
      console.error("Failed to initialize Twilio Device:", error);
      throw error;
    }
  }

  private setupEventListeners(): void {
    if (!this.device) return;

    // Device events
    this.device.on("registered", () => {
      console.log("Twilio Device registered");
      this.options.onRegistered?.();
    });

    this.device.on("unregistered", () => {
      console.log("Twilio Device unregistered");
      this.options.onUnregistered?.();
    });

    this.device.on("error", (error) => {
      console.error("Twilio Device error:", error);
      this.options.onError?.(error);
    });

    this.device.on("incoming", (call) => {
      console.log("Incoming call:", call);
      this.options.onIncoming?.(call);
    });

    this.device.on("tokenWillExpire", () => {
      console.log("Token will expire soon, refreshing...");
      this.options.onTokenWillExpire?.();
      this.refreshToken();
    });
  }

  async refreshToken(): Promise<void> {
    if (!this.identity) {
      throw new Error("No identity set");
    }

    try {
      const { data } = await axios.post("/api/voice/token", { 
        identity: this.identity 
      });
      
      if (this.device) {
        await this.device.updateToken(data.token);
        console.log("Token refreshed successfully");
      }
    } catch (error) {
      console.error("Failed to refresh token:", error);
      throw error;
    }
  }

  async makeCall(to: string, params?: Record<string, any>): Promise<any> {
    if (!this.device) {
      throw new Error("Device not initialized");
    }

    try {
      const call = await this.device.connect({
        params: {
          To: to,
          ...params,
        },
      });

      return call;
    } catch (error) {
      console.error("Failed to make call:", error);
      throw error;
    }
  }

  disconnect(): void {
    if (this.device) {
      this.device.disconnectAll();
      this.device.destroy();
      this.device = null;
    }
  }

  getDevice(): Device | null {
    return this.device;
  }

  isRegistered(): boolean {
    return this.device?.state === "registered";
  }

  async getAudioDevices(): Promise<MediaDeviceInfo[]> {
    if (!this.device) {
      throw new Error("Device not initialized");
    }

    const devices = this.device.audio?.availableInputDevices;
    if (devices instanceof Map) {
      return Array.from(devices.values());
    }
    return [];
  }

  setInputDevice(deviceId: string): void {
    if (!this.device?.audio) {
      throw new Error("Device audio not available");
    }

    this.device.audio.setInputDevice(deviceId);
  }
}

export const twilioDeviceService = new TwilioDeviceService();