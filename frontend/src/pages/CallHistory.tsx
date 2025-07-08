import { useState, useEffect } from 'react';
import CallList from '../components/CallList';
import { apiClient } from '../services/apiClient';
import { Call } from '../types/api.types';
import { RefreshCw } from 'lucide-react';

export default function CallHistory() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchCalls();
  }, []);

  const fetchCalls = async () => {
    try {
      const data = await apiClient.getCalls();
      setCalls(data);
    } catch (error) {
      console.error('Failed to fetch calls:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchCalls();
  };

  return (
    <div className="space-y-6">
      <div className="px-4 sm:px-0 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Call History</h1>
          <p className="mt-2 text-sm text-gray-700">
            View all your calls with recordings and transcripts.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading call history...</p>
            </div>
          ) : (
            <CallList calls={calls} />
          )}
        </div>
      </div>
    </div>
  );
}