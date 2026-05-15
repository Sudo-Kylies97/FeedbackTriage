import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import feedbackService from '../services/FeedbackService';
import { ApiResponse } from '../../../shared/types';

const router = Router();

/**
 * GET /api/stats
 * Get feedback statistics and insights
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response<ApiResponse<any>>) => {
    const stats = await feedbackService.getFeedbackStats();

    res.json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString(),
    });
  })
);

export default router;
