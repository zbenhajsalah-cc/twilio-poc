import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CallInterface from '../components/CallInterface';
import BrowserCallInterface from '../components/BrowserCallInterface';
import CallList from '../components/CallList';
import { apiClient } from '../services/apiClient';
import { Call } from '../types/api.types';

export default function Dashboard() {
  const [recentCalls, setRecentCalls] = useState<Call[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecentCalls();
  }, []);

  const fetchRecentCalls = async () => {
    try {
      const calls = await apiClient.getCalls();
      setRecentCalls(calls.slice(0, 5)); // Show only 5 most recent
    } catch (error) {
      console.error('Failed to fetch calls:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCallMade = (call: Call) => {
    setRecentCalls([call, ...recentCalls.slice(0, 4)]);
    // Navigate to call details after a short delay
    setTimeout(() => {
      navigate(`/call/${call.sid}`);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="px-4 sm:px-0">
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-700">
          Make calls and view recent activity. Calls will be recorded and transcribed automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CallInterface onCallMade={handleCallMade} />
        <BrowserCallInterface />
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Calls</h2>
          {isLoading ? (
            <div className="text-center py-4">
              <p className="text-gray-500">Loading...</p>
            </div>
          ) : (
            <CallList calls={recentCalls} />
          )}
        </div>
      </div>
    </div>
  );
}