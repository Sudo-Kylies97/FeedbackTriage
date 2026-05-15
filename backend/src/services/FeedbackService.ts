import { CreateFeedbackRequest, Feedback, FeedbackAnalysis } from '../../../shared/types';
import feedbackModel from '../models/Feedback';
import analysisModel from '../models/Analysis';
import aiService from './AIService';

export class FeedbackService {
  public async createAndAnalyzeFeedback(
    request: CreateFeedbackRequest
  ): Promise<{ feedback: Feedback; analysis: FeedbackAnalysis }> {
    // Create feedback record
    const feedback = await feedbackModel.create(request);

    // Analyze with AI
    const analysis = await aiService.analyzeFeedback(request.content);

    // Store analysis
    const storedAnalysis = await analysisModel.create(feedback.id, {
      ...analysis,
      feedbackId: feedback.id,
    });

    return { feedback, analysis: storedAnalysis };
  }

  public async getFeedbackWithAnalysis(feedbackId: string): Promise<{
    feedback: Feedback | null;
    analysis: FeedbackAnalysis | null;
  }> {
    const feedback = await feedbackModel.findById(feedbackId);
    if (!feedback) {
      return { feedback: null, analysis: null };
    }

    const analysis = await analysisModel.findByFeedbackId(feedbackId);

    return { feedback, analysis };
  }

  public async getAllFeedbackWithAnalysis(
    limit: number = 100,
    offset: number = 0
  ): Promise<Array<{ feedback: Feedback; analysis: FeedbackAnalysis | null }>> {
    const feedbackList = await feedbackModel.findAll(limit, offset);

    const results = await Promise.all(
      feedbackList.map(async (feedback) => {
        const analysis = await analysisModel.findByFeedbackId(feedback.id);
        return { feedback, analysis };
      })
    );

    return results;
  }

  public async getFilteredFeedbackWithAnalysis(
    sentiment?: string,
    tag?: string,
    limit: number = 100,
    offset: number = 0
  ): Promise<Array<{ feedback: Feedback; analysis: FeedbackAnalysis }>> {
    // Get filtered analyses
    const analyses = await analysisModel.findByFilters(sentiment, tag, limit, offset);

    // Get feedback for each analysis
    const results = await Promise.all(
      analyses.map(async (analysis) => {
        const feedback = await feedbackModel.findById(analysis.feedbackId);
        return { feedback: feedback!, analysis };
      })
    );

    return results.filter((r) => r.feedback);
  }

  public async getHighPriorityFeedback(): Promise<
    Array<{ feedback: Feedback; analysis: FeedbackAnalysis }>
  > {
    const analyses = await analysisModel.findByPriority('critical');

    const results = await Promise.all(
      analyses.map(async (analysis) => {
        const feedback = await feedbackModel.findById(analysis.feedbackId);
        return { feedback: feedback!, analysis };
      })
    );

    return results.filter((r) => r.feedback);
  }

  public async getFeedbackStats(): Promise<{
    total: number;
    bySentiment: Record<string, number>;
    byPriority: Record<string, number>;
  }> {
    const total = await feedbackModel.count();
    const allAnalyses = await analysisModel.findAll(10000, 0);

    const bySentiment: Record<string, number> = {
      positive: 0,
      negative: 0,
      neutral: 0,
      mixed: 0,
    };

    const byPriority: Record<string, number> = {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
    };

    allAnalyses.forEach((analysis) => {
      bySentiment[analysis.sentiment]++;
      byPriority[analysis.priority]++;
    });

    return { total, bySentiment, byPriority };
  }
}

export default new FeedbackService();
