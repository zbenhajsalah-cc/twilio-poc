import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Phone, Clock, Calendar } from 'lucide-react';
import RecordingPlayer from '../components/RecordingPlayer';
import TranscriptViewer from '../components/TranscriptViewer';
import { apiClient } from '../services/apiClient';
import { Call, TranscriptResponse } from '../types/api.types';

export default function CallDetails() {
  const { id } = useParams<{ id: string }>();
  const [call, setCall] = useState<Call | null>(null);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [transcriptData, setTranscriptData] = useState<TranscriptResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchCallDetails(id);
    }
  }, [id]);

  const fetchCallDetails = async (callSid: string) => {
    try {
      const callData = await apiClient.getCall(callSid);
      setCall(callData);

      // Always try to fetch recording (the API will handle if none exists)
      try {
        const url = await apiClient.getRecording(callSid);
        setRecordingUrl(url);
      } catch (error) {
        console.error('Failed to fetch recording:', error);
      }

      // Always try to fetch transcript (the API will handle if none exists)
      try {
        const transcriptResponse = await apiClient.getTranscript(callSid);
        setTranscriptData(transcriptResponse);
      } catch (error) {
        console.error('Failed to fetch transcript:', error);
      }
    } catch (error) {
      console.error('Failed to fetch call details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} minutes ${secs} seconds`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Loading call details...</p>
      </div>
    );
  }

  if (!call) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Call not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="px-4 sm:px-0">
        <Link
          to="/history"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Call History
        </Link>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Call Details</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Call ID: {call.sid}
          </p>
        </div>
        <div className="border-t border-gray-200">
          <dl>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <Phone className="w-4 h-4 mr-2" />
                Direction
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 capitalize">
                {call.direction}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Status</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 capitalize">
                {call.status}
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">From</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {call.from}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">To</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {call.to}
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                Duration
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {formatDuration(call.duration)}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                Date
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {formatDate(call.dateCreated)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {recordingUrl && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recording</h3>
          <RecordingPlayer recordingUrl={recordingUrl} callSid={call.sid} />
        </div>
      )}

      <TranscriptViewer 
        transcript={transcriptData?.transcript || ''} 
        transcriptData={transcriptData || undefined}
        status={transcriptData ? 'completed' : 'in-progress'} 
      />
    </div>
  );
}