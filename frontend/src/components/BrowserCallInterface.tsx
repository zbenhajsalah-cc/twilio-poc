import { useState, useEffect, useRef } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Pause, Play, Loader2 } from 'lucide-react';
import { twilioDeviceService } from '../services/twilioDeviceService';
import { CallState, TwilioCall } from '../types/twilio';

export default function BrowserCallInterface() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentCall, setCurrentCall] = useState<TwilioCall | null>(null);
  const [callState, setCallState] = useState<CallState>({
    isActive: false,
    isMuted: false,
    isOnHold: false,
    duration: 0,
    direction: 'outbound',
    remoteNumber: '',
  });

  const callTimerRef = useRef<number | null>(null);

  useEffect(() => {
    initializeDevice();
    return () => {
      twilioDeviceService.disconnect();
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    };
  }, []);

  const initializeDevice = async () => {
    setIsRegistering(true);
    setError(null);

    try {
      // Initialize with a user identity (in production, this would be from auth)
      const identity = `user-${Date.now()}`;
      
      await twilioDeviceService.initialize(identity, {
        onRegistered: () => {
          setIsInitialized(true);
          setIsRegistering(false);
        },
        onError: (error) => {
          console.error('Device error:', error);
          setError(error.message || 'Device error occurred');
        },
        onIncoming: (call) => {
          handleIncomingCall(call);
        },
      });
    } catch (err) {
      setError('Failed to initialize voice client');
      setIsRegistering(false);
      console.error(err);
    }
  };

  const handleIncomingCall = (call: TwilioCall) => {
    setCurrentCall(call);
    setCallState({
      isActive: true,
      isMuted: false,
      isOnHold: false,
      duration: 0,
      direction: 'inbound',
      remoteNumber: call.parameters.From || 'Unknown',
    });

    // Set up call event listeners
    setupCallListeners(call);

    // Auto-answer for demo (in production, show UI to accept/reject)
    call.accept();
    startCallTimer();
  };

  const makeCall = async () => {
    if (!phoneNumber || !isInitialized) return;

    setError(null);
    try {
      const call = await twilioDeviceService.makeCall(phoneNumber);
      setCurrentCall(call as TwilioCall);
      setCallState({
        ...callState,
        isActive: true,
        direction: 'outbound',
        remoteNumber: phoneNumber,
      });

      setupCallListeners(call);
      startCallTimer();
    } catch (err) {
      setError('Failed to make call');
      console.error(err);
    }
  };

  const setupCallListeners = (call: TwilioCall) => {
    call.on('accept', () => {
      console.log('Call accepted');
    });

    call.on('disconnect', () => {
      console.log('Call disconnected');
      endCall();
    });

    call.on('reject', () => {
      console.log('Call rejected');
      endCall();
    });

    call.on('cancel', () => {
      console.log('Call cancelled');
      endCall();
    });
  };

  const startCallTimer = () => {
    callTimerRef.current = window.setInterval(() => {
      setCallState(prev => ({
        ...prev,
        duration: prev.duration + 1,
      }));
    }, 1000);
  };

  const endCall = () => {
    if (currentCall) {
      currentCall.disconnect();
    }
    
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
    }

    setCurrentCall(null);
    setCallState({
      isActive: false,
      isMuted: false,
      isOnHold: false,
      duration: 0,
      direction: 'outbound',
      remoteNumber: '',
    });
    setPhoneNumber('');
  };

  const toggleMute = () => {
    if (currentCall) {
      const newMuteState = !callState.isMuted;
      currentCall.mute(newMuteState);
      setCallState({ ...callState, isMuted: newMuteState });
    }
  };

  const toggleHold = () => {
    if (currentCall) {
      // Note: Hold functionality requires additional implementation
      // For now, we'll just update the state
      setCallState({ ...callState, isOnHold: !callState.isOnHold });
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleKeyPress = (key: string) => {
    if (callState.isActive && currentCall) {
      currentCall.sendDigits(key);
    } else {
      setPhoneNumber(phoneNumber + key);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 max-w-md mx-auto">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Browser Phone</h2>
      
      {/* Status */}
      <div className="mb-4 text-center">
        {isRegistering && (
          <div className="flex items-center justify-center text-gray-600">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Initializing...
          </div>
        )}
        {isInitialized && !callState.isActive && (
          <div className="text-green-600">Ready to call</div>
        )}
        {callState.isActive && (
          <div className="space-y-2">
            <div className="text-lg font-medium">{callState.remoteNumber}</div>
            <div className="text-gray-600">{formatDuration(callState.duration)}</div>
            <div className="text-sm text-gray-500">
              {callState.direction === 'inbound' ? 'Incoming' : 'Outgoing'} call
            </div>
          </div>
        )}
      </div>

      {/* Phone number input */}
      {!callState.isActive && (
        <div className="mb-4">
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+1234567890"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={!isInitialized}
          />
        </div>
      )}

      {/* Dial pad */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((key) => (
          <button
            key={key}
            onClick={() => handleKeyPress(key)}
            className="py-3 px-4 bg-gray-100 hover:bg-gray-200 rounded-md font-medium text-lg transition-colors"
            disabled={!isInitialized}
          >
            {key}
          </button>
        ))}
      </div>

      {/* Call controls */}
      <div className="flex justify-center space-x-4">
        {!callState.isActive ? (
          <button
            onClick={makeCall}
            disabled={!isInitialized || !phoneNumber}
            className="inline-flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Phone className="w-5 h-5 mr-2" />
            Call
          </button>
        ) : (
          <>
            <button
              onClick={toggleMute}
              className={`p-3 rounded-full transition-colors ${
                callState.isMuted
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              {callState.isMuted ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
            
            <button
              onClick={toggleHold}
              className={`p-3 rounded-full transition-colors ${
                callState.isOnHold
                  ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              {callState.isOnHold ? (
                <Play className="w-5 h-5" />
              ) : (
                <Pause className="w-5 h-5" />
              )}
            </button>
            
            <button
              onClick={endCall}
              className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors"
            >
              <PhoneOff className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}
    </div>
  );
}