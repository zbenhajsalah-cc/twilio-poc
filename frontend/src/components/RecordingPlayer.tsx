import { useState, useEffect } from 'react';
import { Play, Pause, Download, Loader2 } from 'lucide-react';

interface RecordingPlayerProps {
  recordingUrl: string;
  callSid: string;
}

export default function RecordingPlayer({ recordingUrl, callSid }: RecordingPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audioElement = new Audio(recordingUrl);
    setAudio(audioElement);

    audioElement.addEventListener('ended', () => setIsPlaying(false));

    return () => {
      audioElement.pause();
      audioElement.removeEventListener('ended', () => setIsPlaying(false));
    };
  }, [recordingUrl]);

  const togglePlay = () => {
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = recordingUrl;
    link.download = `recording-${callSid}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!recordingUrl) {
    return (
      <div className="flex items-center justify-center py-4 text-gray-500">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        Recording processing...
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
      <button
        onClick={togglePlay}
        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        {isPlaying ? (
          <>
            <Pause className="w-4 h-4 mr-1" />
            Pause
          </>
        ) : (
          <>
            <Play className="w-4 h-4 mr-1" />
            Play
          </>
        )}
      </button>
      <button
        onClick={handleDownload}
        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        <Download className="w-4 h-4 mr-1" />
        Download
      </button>
      <span className="text-sm text-gray-500">Recording ID: {callSid}</span>
    </div>
  );
}