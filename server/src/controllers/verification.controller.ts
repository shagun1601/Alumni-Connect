import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, VerificationStatus } from '../types';
import { VerificationService } from '../services/verification.service';
import { officerDecisionSchema } from '../validators/allOther.validator';

export class VerificationController {
  public static async getRequests(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { status } = req.query;
      const requests = await VerificationService.getRequests(status as VerificationStatus);

      res.json({
        success: true,
        data: requests,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getRequestById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const request = await VerificationService.getRequestById(id);

      res.json({
        success: true,
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async makeDecision(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { decision, reason } = officerDecisionSchema.parse(req.body);
      const request = await VerificationService.reviewRequest(id, req.user!.userId, decision, reason);

      res.json({
        success: true,
        message: `Verification request ${decision.toLowerCase()} successfully.`,
        data: request,
      });
    } catch (error) {
      next(error);
    }
  }
}
