import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticate, requireRoles } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);
router.use(requireRoles(UserRole.ALUMNI_OFFICER, UserRole.PLACEMENT_OFFICER, UserRole.ADMIN));

router.get('/programme', AnalyticsController.getProgrammeAnalytics);
router.get('/export', AnalyticsController.exportReport);

export default router;
