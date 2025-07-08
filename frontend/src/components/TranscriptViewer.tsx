import { FileText, Copy, CheckCircle } from 'lucide-react';
import { useState } from 'react';

interface TranscriptViewerProps {
  transcript: string;
  status?: string;
}

export default function TranscriptViewer({ transcript, status }: TranscriptViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
      <div className="bg-gray-50 rounded-lg p-4">
        <p className="text-sm text-gray-700 whitespace-pre-wrap">{transcript}</p>
      </div>
    </div>
  );
}