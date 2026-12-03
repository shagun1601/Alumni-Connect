import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticate, requireRoles } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);
router.use(requireRoles(UserRole.ADMIN));

router.get('/users', AdminController.getUsers);
router.patch('/users/:id/role', AdminController.updateUserRole);
router.patch('/users/:id/status', AdminController.updateUserStatus);
router.get('/settings', AdminController.getSettings);
router.put('/settings', AdminController.updateSetting);
router.get('/audit-logs', AdminController.getAuditLogs);
router.post('/jobs/expire-requests', AdminController.triggerExpiryJob);
router.post('/jobs/engagement-audit', AdminController.triggerEngagementJob);

export default router;
