import { Router } from 'express';
import { AlumniController } from '../controllers/alumni.controller';
import { authenticate, requireRoles } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);
router.use(requireRoles(UserRole.ALUMNI_MENTOR, UserRole.ADMIN));

router.get('/me', AlumniController.getMyProfile);
router.patch('/me', AlumniController.updateMyProfile);
router.patch('/me/capacity', AlumniController.updateCapacity);
router.put('/me/availability', AlumniController.updateAvailability);
router.get('/verification-status', AlumniController.getVerificationStatus);
router.post('/verify', AlumniController.submitVerification);

export default router;
