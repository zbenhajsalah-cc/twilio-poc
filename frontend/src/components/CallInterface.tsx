import { useState } from 'react';
import { Phone, Loader2 } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import { Call } from '../types/api.types';

interface CallInterfaceProps {
  onCallMade: (call: Call) => void;
}

export default function CallInterface({ onCallMade }: CallInterfaceProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const call = await apiClient.makeCall({ to: phoneNumber });
      onCallMade(call);
      setPhoneNumber('');
    } catch (err) {
      setError('Failed to make call. Please check the phone number and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Make a Call</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
            Phone Number
          </label>
          <input
            type="tel"
            id="phone"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+1234567890"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
            required
            disabled={isLoading}
          />
          <p className="mt-1 text-sm text-gray-500">
            Enter phone number with country code (e.g., +1234567890)
          </p>
        </div>
        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}
        <button
          type="submit"
          disabled={isLoading || !phoneNumber}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Calling...
            </>
          ) : (
            <>
              <Phone className="w-4 h-4 mr-2" />
              Make Call
            </>
          )}
        </button>
      </form>
    </div>
  );
}