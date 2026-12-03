import { Router } from 'express';
import { RequestController } from '../controllers/request.controller';
import { authenticate, requireRoles } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);

// Student creates mentorship request
router.post('/', requireRoles(UserRole.STUDENT), RequestController.createRequest);

// List requests for current user (student or mentor)
router.get('/', RequestController.getMyRequests);
router.get('/:id', RequestController.getRequestById);

// Mentor actions (accept/decline)
router.patch('/:id/accept', requireRoles(UserRole.ALUMNI_MENTOR), RequestController.acceptRequest);
router.patch('/:id/decline', requireRoles(UserRole.ALUMNI_MENTOR), RequestController.declineRequest);

// Student action (cancel pending request)
router.patch('/:id/cancel', requireRoles(UserRole.STUDENT), RequestController.cancelRequest);

export default router;
