import { describe, it, expect, vi, beforeEach } from 'vitest';
import feedbackService from '../FeedbackService';
import feedbackModel from '../../models/Feedback';
import analysisModel from '../../models/Analysis';
import aiService from '../AIService';
import type { Feedback, FeedbackAnalysis } from '../../../../shared/types';

vi.mock('../../models/Feedback');
vi.mock('../../models/Analysis');
vi.mock('../AIService');

describe('FeedbackService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createAndAnalyzeFeedback', () => {
    it('should create feedback and analysis', async () => {
      const mockFeedback = {
        id: 'test-id',
        content: 'Test feedback',
        userId: 'user-1',
        email: 'test@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockAnalysis: FeedbackAnalysis = {
        id: 'analysis-id',
        feedbackId: 'test-id',
        summary: 'Test summary',
        sentiment: 'positive',
        tags: ['bug'],
        priority: 'high',
        recommendedAction: 'Fix immediately',
        confidence: 0.95,
        createdAt: new Date(),
      };

      vi.mocked(feedbackModel.create).mockResolvedValue(mockFeedback);
      vi.mocked(aiService.analyzeFeedback).mockResolvedValue({
        summary: 'Test summary',
        sentiment: 'positive',
        tags: ['bug'],
        priority: 'high',
        recommendedAction: 'Fix immediately',
        confidence: 0.95,
      });
      vi.mocked(analysisModel.create).mockResolvedValue(mockAnalysis);

      const result = await feedbackService.createAndAnalyzeFeedback({
        content: 'Test feedback',
        email: 'test@example.com',
      });

      expect(result.feedback).toEqual(mockFeedback);
      expect(result.analysis).toEqual(mockAnalysis);
      expect(feedbackModel.create).toHaveBeenCalled();
      expect(aiService.analyzeFeedback).toHaveBeenCalled();
      expect(analysisModel.create).toHaveBeenCalled();
    });
  });

  describe('getFeedbackStats', () => {
    it('should compute stats from all analyses', async () => {
      const mockAnalyses: FeedbackAnalysis[] = [
        {
          id: 'a1',
          feedbackId: 'f1',
          sentiment: 'positive',
          priority: 'high',
          summary: 'Test 1',
          tags: [],
          recommendedAction: 'Action 1',
          confidence: 0.8,
          createdAt: new Date(),
        },
        {
          id: 'a2',
          feedbackId: 'f2',
          sentiment: 'negative',
          priority: 'medium',
          summary: 'Test 2',
          tags: [],
          recommendedAction: 'Action 2',
          confidence: 0.7,
          createdAt: new Date(),
        },
        {
          id: 'a3',
          feedbackId: 'f3',
          sentiment: 'positive',
          priority: 'low',
          summary: 'Test 3',
          tags: [],
          recommendedAction: 'Action 3',
          confidence: 0.9,
          createdAt: new Date(),
        },
      ];

      vi.mocked(feedbackModel.count).mockResolvedValue(3);
      vi.mocked(analysisModel.findAll).mockResolvedValue(mockAnalyses);

      const stats = await feedbackService.getFeedbackStats();

      expect(stats.total).toBe(3);
      expect(stats.bySentiment.positive).toBe(2);
      expect(stats.bySentiment.negative).toBe(1);
      expect(stats.byPriority.high).toBe(1);
      expect(stats.byPriority.medium).toBe(1);
      expect(stats.byPriority.low).toBe(1);
    });
  });

  describe('getHighPriorityFeedback', () => {
    it('should return only critical priority feedback', async () => {
      const mockAnalyses: FeedbackAnalysis[] = [
        {
          id: 'a1',
          feedbackId: 'f1',
          priority: 'critical',
          sentiment: 'positive',
          tags: ['bug'],
          summary: 'Test',
          recommendedAction: 'Action',
          confidence: 0.9,
          createdAt: new Date(),
        },
      ];

      const mockFeedback: Feedback = {
        id: 'f1',
        content: 'Critical issue',
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: undefined,
        email: undefined,
      };

      vi.mocked(analysisModel.findByPriority).mockResolvedValue(mockAnalyses);
      vi.mocked(feedbackModel.findById).mockResolvedValue(mockFeedback);

      const result = await feedbackService.getHighPriorityFeedback();

      expect(result).toHaveLength(1);
      expect(result[0].analysis.priority).toBe('critical');
      expect(analysisModel.findByPriority).toHaveBeenCalledWith('critical');
    });
  });
});
