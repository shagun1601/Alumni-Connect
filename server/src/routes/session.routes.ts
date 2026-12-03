import { Router } from 'express';
import { MentorshipController } from '../controllers/mentorship.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.patch('/:sessionId/status', MentorshipController.updateSessionStatus);
router.patch('/:sessionId/notes', MentorshipController.updateSessionNotes);

export default router;
