import { Router } from 'express';
import { MentorshipController } from '../controllers/mentorship.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.patch('/:goalId/status', MentorshipController.updateGoalStatus);
router.patch('/action-items/:itemId/status', MentorshipController.updateActionItemStatus);

export default router;
