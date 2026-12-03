import { Router } from 'express';
import { StudentController } from '../controllers/student.controller';
import { authenticate, requireRoles } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);
router.use(requireRoles(UserRole.STUDENT, UserRole.ADMIN));

router.get('/me/profile', StudentController.getMyProfile);
router.put('/me/profile', StudentController.updateMyProfile);

export default router;
