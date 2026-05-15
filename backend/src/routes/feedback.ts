import { Router, Request, Response } from 'express';
import Joi from 'joi';
import { asyncHandler } from '../middleware/errorHandler';
import feedbackService from '../services/FeedbackService';
import { CreateFeedbackRequest, ApiResponse } from '../../../shared/types';

const router = Router();

// Validation schema
const createFeedbackSchema = Joi.object({
  content: Joi.string().required().min(10).max(5000),
  userId: Joi.string().optional(),
  email: Joi.string().email().optional(),
});

/**
 * POST /api/feedback
 * Create new feedback and analyze it with AI
 */
router.post(
  '/',
  asyncHandler(async (req: Request, res: Response<ApiResponse<any>>) => {
    const { error, value } = createFeedbackSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      });
    }

    const request: CreateFeedbackRequest = value;
    const result = await feedbackService.createAndAnalyzeFeedback(request);

    res.status(201).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  })
);

/**
 * GET /api/feedback/:id
 * Get feedback with its analysis
 */
router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response<ApiResponse<any>>) => {
    const { id } = req.params;
    const result = await feedbackService.getFeedbackWithAnalysis(id);

    if (!result.feedback) {
      return res.status(404).json({
        success: false,
        error: 'Feedback not found',
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  })
);

/**
 * GET /api/feedback
 * Get all feedback with pagination and optional filters (sentiment, tag)
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response<ApiResponse<any>>) => {
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = parseInt(req.query.offset as string) || 0;
    const sentiment = req.query.sentiment as string | undefined;
    const tag = req.query.tag as string | undefined;

    let results;

    if (sentiment || tag) {
      // Use filtered query
      results = await feedbackService.getFilteredFeedbackWithAnalysis(sentiment, tag, limit, offset);
    } else {
      // Get all feedback
      const allResults = await feedbackService.getAllFeedbackWithAnalysis(limit, offset);
      results = allResults;
    }

    res.json({
      success: true,
      data: {
        items: results,
        limit,
        offset,
        filters: {
          sentiment: sentiment || null,
          tag: tag || null,
        },
      },
      timestamp: new Date().toISOString(),
    });
  })
);

/**
 * GET /api/feedback/priority/high
 * Get high-priority feedback
 */
router.get(
  '/priority/high',
  asyncHandler(async (req: Request, res: Response<ApiResponse<any>>) => {
    const results = await feedbackService.getHighPriorityFeedback();

    res.json({
      success: true,
      data: results,
      timestamp: new Date().toISOString(),
    });
  })
);

export default router;
