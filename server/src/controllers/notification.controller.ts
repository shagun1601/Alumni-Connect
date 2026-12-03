import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { NotificationModel } from '../models/Notification';
import { NotFoundError } from '../utils/errors';

export class NotificationController {
  public static async getMyNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const notifications = await NotificationModel.find({ recipientId: req.user!.userId })
        .sort({ createdAt: -1 })
        .limit(40);

      const unreadCount = await NotificationModel.countDocuments({
        recipientId: req.user!.userId,
        isRead: false,
      });

      res.json({
        success: true,
        data: notifications,
        unreadCount,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const notification = await NotificationModel.findOneAndUpdate(
        { _id: id, recipientId: req.user!.userId },
        { isRead: true },
        { new: true }
      );

      if (!notification) {
        throw new NotFoundError('Notification not found.');
      }

      res.json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async markAllAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await NotificationModel.updateMany(
        { recipientId: req.user!.userId, isRead: false },
        { isRead: true }
      );

      res.json({
        success: true,
        message: 'All notifications marked as read.',
      });
    } catch (error) {
      next(error);
    }
  }
}
