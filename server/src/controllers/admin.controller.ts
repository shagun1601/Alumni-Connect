import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, UserRole, AccountStatus } from '../types';
import { UserModel } from '../models/User';
import { SystemSettingModel } from '../models/SystemSetting';
import { AuditLogModel } from '../models/AuditLog';
import { RequestService } from '../services/request.service';
import { EngagementService } from '../services/engagement.service';
import { NotFoundError } from '../utils/errors';
import { escapeRegex } from '../utils/regex';

export class AdminController {
  public static async getUsers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { role, status, search, page = '1', limit = '20' } = req.query;
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      const query: any = {};
      if (role) query.role = role;
      if (status) query.status = status;
      if (search) {
        const regex = new RegExp(escapeRegex(search as string), 'i');
        query.$or = [{ fullName: regex }, { email: regex }];
      }

      const total = await UserModel.countDocuments(query);
      const users = await UserModel.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum);

      res.json({
        success: true,
        data: users,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateUserRole(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!Object.values(UserRole).includes(role)) {
        throw new Error('Invalid user role specified');
      }

      const user = await UserModel.findByIdAndUpdate(id, { role }, { new: true }).select('-passwordHash');
      if (!user) {
        throw new NotFoundError('User not found.');
      }

      await AuditLogModel.create({
        action: 'ADMIN_UPDATED_USER_ROLE',
        performedBy: req.user!.userId,
        targetEntity: 'User',
        entityId: id,
        details: { newRole: role },
      });

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateUserStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!Object.values(AccountStatus).includes(status)) {
        throw new Error('Invalid account status specified');
      }

      const user = await UserModel.findByIdAndUpdate(id, { status }, { new: true }).select('-passwordHash');
      if (!user) {
        throw new NotFoundError('User not found.');
      }

      await AuditLogModel.create({
        action: 'ADMIN_UPDATED_USER_STATUS',
        performedBy: req.user!.userId,
        targetEntity: 'User',
        entityId: id,
        details: { newStatus: status },
      });

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getSettings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const settings = await SystemSettingModel.find().sort({ key: 1 });
      res.json({
        success: true,
        data: settings,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateSetting(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { key, value, description } = req.body;
      const setting = await SystemSettingModel.findOneAndUpdate(
        { key },
        { value, description, updatedBy: req.user!.userId },
        { upsert: true, new: true }
      );

      await AuditLogModel.create({
        action: 'ADMIN_UPDATED_SYSTEM_SETTING',
        performedBy: req.user!.userId,
        targetEntity: 'SystemSetting',
        entityId: setting._id.toString(),
        details: { key, value },
      });

      res.json({
        success: true,
        data: setting,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { page = '1', limit = '30' } = req.query;
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      const total = await AuditLogModel.countDocuments();
      const logs = await AuditLogModel.find()
        .populate('performedBy', 'fullName email role')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum);

      res.json({
        success: true,
        data: logs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async triggerExpiryJob(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const count = await RequestService.processExpiredRequests();
      res.json({
        success: true,
        message: `Request expiry job completed. Expired ${count} pending requests.`,
        data: { expiredCount: count },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async triggerEngagementJob(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await EngagementService.runEngagementAudit();
      res.json({
        success: true,
        message: 'Engagement audit job completed.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
