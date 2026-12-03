import { Router } from 'express';
import { VerificationController } from '../controllers/verification.controller';
import { authenticate, requireRoles } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);
router.use(requireRoles(UserRole.ALUMNI_OFFICER, UserRole.ADMIN));

router.get('/', VerificationController.getRequests);
router.get('/:id', VerificationController.getRequestById);
router.patch('/:id/decision', VerificationController.makeDecision);

export default router;
