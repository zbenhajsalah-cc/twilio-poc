import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { unlink } from "fs/promises";
import { writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import dotenv from "dotenv";
import { logger } from "../utils/logger";

dotenv.config();

const apiKey = process.env.ELEVENLABS_API_KEY;

if (!apiKey) {
  logger.error("ElevenLabs API key missing", undefined, {
    hasApiKey: !!apiKey,
  });
  throw new Error("ElevenLabs API key is not properly configured");
}

const client = new ElevenLabsClient({
  apiKey,
});

logger.info("ElevenLabs client initialized");

export const elevenlabsService = {
  /**
   * Transcribe audio from a URL using ElevenLabs SDK
   * @param audioUrl The URL of the audio file to transcribe
   * @param authToken Optional auth token for downloading protected audio
   * @returns The transcribed text or null if transcription fails
   */
  async transcribeAudioFromUrl(
    audioUrl: string,
    authToken?: string,
  ): Promise<{ text: string | null; additionalFormats?: any } | null> {
    let tempFilePath: string | null = null;

    try {
      logger.info("Starting audio transcription with ElevenLabs SDK", {
        audioUrl,
      });

      // Download the audio file with optional authentication
      const headers: Record<string, string> = {};
      if (authToken) {
        headers["Authorization"] = `Basic ${authToken}`;
      }

      const response = await fetch(audioUrl, { headers });
      if (!response.ok) {
        throw new Error(`Failed to download audio: ${response.statusText}`);
      }

      // Create a temporary file
      const tempFileName = `audio_${Date.now()}.mp3`;
      tempFilePath = join(tmpdir(), tempFileName);

      const buffer = Buffer.from(await response.arrayBuffer());
      await writeFile(tempFilePath, buffer);

      logger.debug("Audio file downloaded", {
        tempFilePath,
        size: buffer.length,
      });

      // Create a File object from the buffer
      const audioFile = new File([buffer], tempFileName, {
        type: "audio/mpeg",
      });

      // Use ElevenLabs SDK for transcription
      const result = await client.speechToText.convert({
        modelId: "scribe_v1",
        file: audioFile,
        numSpeakers: 2,
        diarize: true,
        additionalFormats: [{ format: "segmented_json" }],
      });

      const json = result.additionalFormats;

      logger.info("Transcription completed via ElevenLabs SDK", {
        audioUrl,
        language: result.languageCode,
        confidence: result.languageProbability,
        transcriptionLength: result.text?.length || 0,
        hasAdditionalFormats: !!json,
      });

      return {
        text: result.text || null,
        additionalFormats: json,
      };
    } catch (error: any) {
      logger.error("Error transcribing audio with ElevenLabs SDK", error, {
        audioUrl,
      });
      return null;
    } finally {
      // Clean up temporary file
      if (tempFilePath) {
        try {
          await unlink(tempFilePath);
          logger.debug("Temporary audio file deleted", { tempFilePath });
        } catch (error) {
          logger.warn("Failed to delete temporary audio file", {
            tempFilePath,
            error,
          });
        }
      }
    }
  },

  /**
   * Transcribe audio from a buffer using ElevenLabs SDK
   * @param audioBuffer The audio buffer to transcribe
   * @param fileName The name of the file (for proper MIME type detection)
   * @returns The transcribed text or null if transcription fails
   */
  async transcribeAudioFromBuffer(
    audioBuffer: Buffer,
    fileName: string = "audio.mp3",
  ): Promise<{ text: string | null; additionalFormats?: any } | null> {
    try {
      logger.info(
        "Starting audio transcription from buffer with ElevenLabs SDK",
        {
          bufferSize: audioBuffer.length,
          fileName,
        },
      );

      // Create a File object from the buffer
      const audioFile = new File([audioBuffer], fileName, {
        type: "audio/mpeg",
      });

      // Use ElevenLabs SDK for transcription
      const result = await client.speechToText.convert({
        modelId: "scribe_v1",
        file: audioFile,
        diarize: true,
        numSpeakers: 2,
        additionalFormats: [{ format: "segmented_json" }],
      });

      const json = result.additionalFormats;

      logger.info("Transcription completed from buffer via ElevenLabs SDK", {
        language: result.languageCode,
        confidence: result.languageProbability,
        transcriptionLength: result.text?.length || 0,
        hasAdditionalFormats: !!json,
      });

      return {
        text: result.text || null,
        additionalFormats: json,
      };
    } catch (error: any) {
      logger.error(
        "Error transcribing audio from buffer with ElevenLabs SDK",
        error,
      );
      return null;
    }
  },
};
