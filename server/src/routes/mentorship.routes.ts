import { Router } from 'express';
import { MentorshipController } from '../controllers/mentorship.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Mentorship overview
router.get('/', MentorshipController.getMyMentorships);
router.get('/:id', MentorshipController.getMentorshipById);

// Sessions
router.post('/:id/sessions', MentorshipController.createSession);
router.get('/:id/sessions', MentorshipController.getSessions);

// Goals & Action Items
router.get('/:id/goals', MentorshipController.getGoals);
router.post('/:id/goals', MentorshipController.createGoal);
router.post('/:id/action-items', MentorshipController.createActionItem);

// Feedback
router.post('/:id/feedback', MentorshipController.submitFeedback);
router.get('/:id/feedback', MentorshipController.getFeedback);

// Messages
router.post('/:id/messages', MentorshipController.sendMessage);
router.get('/:id/messages', MentorshipController.getMessages);

export default router;
