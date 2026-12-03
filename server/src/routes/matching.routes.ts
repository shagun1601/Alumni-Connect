import { Router } from 'express';
import { MentorDiscoveryController } from '../controllers/mentorDiscovery.controller';
import { authenticate, requireRoles } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);
router.use(requireRoles(UserRole.STUDENT, UserRole.ADMIN));

router.get('/recommendations', MentorDiscoveryController.getRecommendations);

export default router;
