import { Router, Request, Response } from 'express';
import { twilioService } from '../services/twilioService';
import { CallRequest } from '../types/twilio.types';

const router = Router();

// Make a new call
router.post('/make', async (req: Request<{}, {}, CallRequest>, res: Response) => {
  try {
    const { to, from } = req.body;
    
    if (!to) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    const call = await twilioService.makeCall({ to, from });
    res.json(call);
  } catch (error) {
    console.error('Error making call:', error);
    res.status(500).json({ error: 'Failed to make call' });
  }
});

// Get all calls
router.get('/', async (_req: Request, res: Response) => {
  try {
    const calls = await twilioService.getCalls();
    res.json(calls);
  } catch (error) {
    console.error('Error fetching calls:', error);
    res.status(500).json({ error: 'Failed to fetch calls' });
  }
});

// Get specific call
router.get('/:callSid', async (req: Request, res: Response) => {
  try {
    const { callSid } = req.params;
    const call = await twilioService.getCall(callSid);
    
    if (!call) {
      return res.status(404).json({ error: 'Call not found' });
    }
    
    res.json(call);
  } catch (error) {
    console.error('Error fetching call:', error);
    res.status(500).json({ error: 'Failed to fetch call' });
  }
});

// Get call recording
router.get('/:callSid/recording', async (req: Request, res: Response) => {
  try {
    const { callSid } = req.params;
    const recordingUrl = await twilioService.getRecording(callSid);
    
    if (!recordingUrl) {
      return res.status(404).json({ error: 'Recording not found' });
    }
    
    res.json({ recordingUrl });
  } catch (error) {
    console.error('Error fetching recording:', error);
    res.status(500).json({ error: 'Failed to fetch recording' });
  }
});

// Get call transcript
router.get('/:callSid/transcript', async (req: Request, res: Response) => {
  try {
    const { callSid } = req.params;
    const transcript = await twilioService.getTranscript(callSid);
    
    if (!transcript) {
      return res.status(404).json({ error: 'Transcript not found' });
    }
    
    res.json({ transcript });
  } catch (error) {
    console.error('Error fetching transcript:', error);
    res.status(500).json({ error: 'Failed to fetch transcript' });
  }
});

export { router as callRoutes };