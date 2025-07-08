import { FileText, Copy, CheckCircle, User } from 'lucide-react';
import { useState } from 'react';
import { TranscriptResponse, TranscriptSegment } from '../types/api.types';

interface TranscriptViewerProps {
  transcript: string;
  transcriptData?: TranscriptResponse;
  status?: string;
}

export default function TranscriptViewer({ transcript, transcriptData, status }: TranscriptViewerProps) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'text' | 'segments'>('segments');

  // Parse segments from additionalFormats
  const getSegments = (): TranscriptSegment[] => {
    if (!transcriptData?.additionalFormats) return [];
    
    const segmentedFormat = transcriptData.additionalFormats.find(
      format => format.requestedFormat === 'segmented_json'
    );
    
    if (!segmentedFormat) return [];
    
    try {
      const parsed = JSON.parse(segmentedFormat.content);
      return parsed.segments || [];
    } catch (error) {
      console.error('Failed to parse segments:', error);
      return [];
    }
  };

  const segments = getSegments();
  const hasSegments = segments.length > 0;

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSpeakerColor = (speakerId: string): string => {
    const speakerNum = parseInt(speakerId.replace('speaker_', ''), 10) || 0;
    const colors = [
      'bg-blue-50 border-blue-200',
      'bg-green-50 border-green-200',
      'bg-purple-50 border-purple-200',
      'bg-yellow-50 border-yellow-200',
      'bg-pink-50 border-pink-200',
    ];
    return colors[speakerNum % colors.length];
  };

  const getSpeakerLabel = (speakerId: string): string => {
    const speakerNum = parseInt(speakerId.replace('speaker_', ''), 10) || 0;
    return `Speaker ${speakerNum + 1}`;
  };

  const getSegmentTimeRange = (segment: TranscriptSegment): { start: number; end: number } => {
    if (!segment.words || segment.words.length === 0) {
      return { start: 0, end: 0 };
    }
    
    const firstWord = segment.words[0];
    const lastWord = segment.words[segment.words.length - 1];
    return {
      start: firstWord.start,
      end: lastWord.end
    };
  };

  const getSegmentSpeaker = (segment: TranscriptSegment): string => {
    // Find the first word that's not a spacing to get the speaker
    const firstWord = segment.words.find(w => w.type === 'word' || w.type === 'audio_event');
    return firstWord?.speaker_id || 'speaker_0';
  };

  if (!transcript && status !== 'completed') {
    return (
      <div className="text-center py-8 text-gray-500">
        <FileText className="mx-auto h-12 w-12 text-gray-400 mb-2" />
        <p>Transcript is being processed...</p>
      </div>
    );
  }

  if (!transcript) {
    return (
      <div className="text-center py-8 text-gray-500">
        <FileText className="mx-auto h-12 w-12 text-gray-400 mb-2" />
        <p>No transcript available</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900">Call Transcript</h3>
        <div className="flex items-center space-x-2">
          {hasSegments && (
            <div className="flex rounded-md shadow-sm" role="group">
              <button
                onClick={() => setViewMode('segments')}
                className={`px-3 py-1 text-sm font-medium rounded-l-md border ${
                  viewMode === 'segments'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Speakers
              </button>
              <button
                onClick={() => setViewMode('text')}
                className={`px-3 py-1 text-sm font-medium rounded-r-md border-t border-b border-r ${
                  viewMode === 'text'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Text
              </button>
            </div>
          )}
          <button
            onClick={handleCopy}
            className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {copied ? (
              <>
                <CheckCircle className="w-4 h-4 mr-1 text-green-500" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
      
      {viewMode === 'segments' && hasSegments ? (
        <div className="space-y-3">
          {segments.map((segment: TranscriptSegment, index: number) => {
            const speakerId = getSegmentSpeaker(segment);
            const timeRange = getSegmentTimeRange(segment);
            
            return (
              <div
                key={index}
                className={`rounded-lg border p-4 ${getSpeakerColor(speakerId)}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">
                      {getSpeakerLabel(speakerId)}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {formatTime(timeRange.start)} - {formatTime(timeRange.end)}
                  </span>
                </div>
                <p className="text-sm text-gray-800">{segment.text}</p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{transcript}</p>
        </div>
      )}
    </div>
  );
}