import { Router, Request, Response } from 'express';
import { twilioService } from '../services/twilioService';
import { CallRequest } from '../types/twilio.types';
import { logger } from '../utils/logger';

const router = Router();

// Make a new call
router.post('/make', async (req: Request<{}, {}, CallRequest>, res: Response) => {
  try {
    const { to, from } = req.body;
    
    if (!to) {
      logger.warn('Call attempt without phone number', { body: req.body });
      return res.status(400).json({ error: 'Phone number is required' });
    }

    logger.info('Initiating call', { to, from });
    const call = await twilioService.makeCall({ to, from });
    logger.info('Call initiated successfully', { callSid: call.sid, to, from });
    res.json(call);
  } catch (error) {
    logger.error('Failed to make call', error as Error, { to: req.body.to, from: req.body.from });
    res.status(500).json({ error: 'Failed to make call' });
  }
});

// Get all calls
router.get('/', async (_req: Request, res: Response) => {
  try {
    logger.debug('Fetching all calls');
    const calls = await twilioService.getCalls();
    logger.info('Calls fetched successfully', { count: calls.length });
    res.json(calls);
  } catch (error) {
    logger.error('Failed to fetch calls', error as Error);
    res.status(500).json({ error: 'Failed to fetch calls' });
  }
});

// Get specific call
router.get('/:callSid', async (req: Request, res: Response) => {
  try {
    const { callSid } = req.params;
    logger.debug('Fetching call details', { callSid });
    const call = await twilioService.getCall(callSid);
    
    if (!call) {
      logger.warn('Call not found', { callSid });
      return res.status(404).json({ error: 'Call not found' });
    }
    
    logger.info('Call details fetched', { callSid });
    res.json(call);
  } catch (error) {
    logger.error('Failed to fetch call', error as Error, { callSid: req.params.callSid });
    res.status(500).json({ error: 'Failed to fetch call' });
  }
});

// Get call recording
router.get('/:callSid/recording', async (req: Request, res: Response) => {
  try {
    const { callSid } = req.params;
    logger.debug('Fetching recording', { callSid });
    const recordingUrl = await twilioService.getRecording(callSid);
    
    if (!recordingUrl) {
      logger.warn('Recording not found', { callSid });
      return res.status(404).json({ error: 'Recording not found' });
    }
    
    logger.info('Recording URL fetched', { callSid });
    res.json({ recordingUrl });
  } catch (error) {
    logger.error('Failed to fetch recording', error as Error, { callSid: req.params.callSid });
    res.status(500).json({ error: 'Failed to fetch recording' });
  }
});

// Get call transcript
router.get('/:callSid/transcript', async (req: Request, res: Response) => {
  try {
    const { callSid } = req.params;
    logger.debug('Fetching transcript', { callSid });
    const transcript = await twilioService.getTranscript(callSid);
    
    if (!transcript) {
      logger.warn('Transcript not found', { callSid });
      return res.status(404).json({ error: 'Transcript not found' });
    }
    
    logger.info('Transcript fetched', { callSid, length: transcript.length });
    res.json({ transcript });
  } catch (error) {
    logger.error('Failed to fetch transcript', error as Error, { callSid: req.params.callSid });
    res.status(500).json({ error: 'Failed to fetch transcript' });
  }
});

export { router as callRoutes };