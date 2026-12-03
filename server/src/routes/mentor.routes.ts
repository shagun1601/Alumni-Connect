import { Router } from 'express';
import { MentorDiscoveryController } from '../controllers/mentorDiscovery.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public mentor directory and profile viewing (email/phone stripped by serializer)
router.get('/', MentorDiscoveryController.listMentors);
router.get('/:id', MentorDiscoveryController.getMentorById);

export default router;
