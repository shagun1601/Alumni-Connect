import { Router } from 'express';
import authRoutes from './auth.routes';
import alumniRoutes from './alumni.routes';
import studentRoutes from './student.routes';
import mentorRoutes from './mentor.routes';
import matchingRoutes from './matching.routes';
import requestRoutes from './request.routes';
import mentorshipRoutes from './mentorship.routes';
import sessionRoutes from './session.routes';
import goalRoutes from './goal.routes';
import verificationRoutes from './verification.routes';
import notificationRoutes from './notification.routes';
import analyticsRoutes from './analytics.routes';
import adminRoutes from './admin.routes';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/alumni', alumniRoutes);
apiRouter.use('/students', studentRoutes);
apiRouter.use('/mentors', mentorRoutes);
apiRouter.use('/matching', matchingRoutes);
apiRouter.use('/requests', requestRoutes);
apiRouter.use('/mentorships', mentorshipRoutes);
apiRouter.use('/sessions', sessionRoutes);
apiRouter.use('/goals', goalRoutes);
apiRouter.use('/verification-requests', verificationRoutes);
apiRouter.use('/notifications', notificationRoutes);
apiRouter.use('/analytics', analyticsRoutes);
apiRouter.use('/admin', adminRoutes);

export default apiRouter;
