import crypto from 'crypto';
import OpenAI from 'openai';
import { config } from '../config/env';
import { FeedbackAnalysis } from '../../../shared/types';

interface CachedAnalysis {
  analysis: Omit<FeedbackAnalysis, 'id' | 'feedbackId' | 'createdAt'>;
  timestamp: number;
  hitCount: number;
}

export class AIService {
  private openai: OpenAI | null;
  private useMockAnalysis: boolean;
  private analysisCache: Map<string, CachedAnalysis>;
  private cacheMaxAge: number = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
  private maxCacheSize: number = 10000;

  constructor() {
    this.useMockAnalysis = !config.openai.apiKey;
    this.analysisCache = new Map();
    if (!this.useMockAnalysis) {
      this.openai = new OpenAI({
        apiKey: config.openai.apiKey,
      });
    } else {
      this.openai = null;
    }
  }

  /**
   * Generate a hash of the feedback content for caching purposes
   */
  private generateContentHash(content: string): string {
    return crypto.createHash('sha256').update(content.trim().toLowerCase()).digest('hex');
  }

  /**
   * Check if a cached analysis is still valid
   */
  private isCacheValid(cached: CachedAnalysis): boolean {
    return Date.now() - cached.timestamp < this.cacheMaxAge;
  }

  /**
   * Evict oldest cache entries if cache size exceeds limit
   */
  private evictOldestEntries(): void {
    if (this.analysisCache.size > this.maxCacheSize) {
      const entriesToDelete = this.analysisCache.size - this.maxCacheSize + 100; // Delete 100 extra to reduce future evictions
      const sortedEntries = Array.from(this.analysisCache.entries()).sort(
        (a, b) => a[1].timestamp - b[1].timestamp
      );
      for (let i = 0; i < entriesToDelete; i++) {
        this.analysisCache.delete(sortedEntries[i][0]);
      }
      console.log(
        `[AI Service] Evicted ${entriesToDelete} cache entries. Cache size: ${this.analysisCache.size}`
      );
    }
  }

  private getMockAnalysis(
    feedbackContent: string
  ): Omit<FeedbackAnalysis, 'id' | 'feedbackId' | 'createdAt'> {
    // Generate mock analysis based on feedback content length and keywords
    const content = feedbackContent.toLowerCase();
    const sentiments = ['positive', 'negative', 'neutral', 'mixed'] as const;
    const priorities = ['low', 'medium', 'high', 'critical'] as const;

    // Simple sentiment detection
    let sentiment: typeof sentiments[number] = 'neutral';
    if (content.includes('great') || content.includes('love') || content.includes('excellent')) {
      sentiment = 'positive';
    } else if (content.includes('bad') || content.includes('hate') || content.includes('terrible')) {
      sentiment = 'negative';
    }

    // Simple priority detection
    let priority: typeof priorities[number] = 'medium';
    if (
      content.includes('urgent') ||
      content.includes('critical') ||
      content.includes('broken')
    ) {
      priority = 'critical';
    } else if (content.includes('issue') || content.includes('problem')) {
      priority = 'high';
    }

    // Generate mock tags
    const tags = [];
    if (content.includes('feature')) tags.push('feature-request');
    if (content.includes('bug') || content.includes('error')) tags.push('bug');
    if (content.includes('ui') || content.includes('design')) tags.push('ui-ux');
    if (content.includes('performance') || content.includes('slow')) tags.push('performance');
    if (tags.length === 0) tags.push('general-feedback');

    return {
      summary: feedbackContent.substring(0, 100) + (feedbackContent.length > 100 ? '...' : ''),
      sentiment,
      tags,
      priority,
      recommendedAction: `Review and categorize this ${sentiment} ${priority}-priority feedback`,
      confidence: 0.5,
    };
  }

  public async analyzeFeedback(
    feedbackContent: string
  ): Promise<Omit<FeedbackAnalysis, 'id' | 'feedbackId' | 'createdAt'>> {
    // Generate hash for caching
    const contentHash = this.generateContentHash(feedbackContent);

    // Check cache first
    const cached = this.analysisCache.get(contentHash);
    if (cached && this.isCacheValid(cached)) {
      cached.hitCount++;
      console.log(
        `[AI Service] Cache hit for content hash ${contentHash.substring(0, 8)}... (hits: ${cached.hitCount})`
      );
      return cached.analysis;
    }

    // Use mock analysis if API key not configured
    if (this.useMockAnalysis) {
      const analysis = this.getMockAnalysis(feedbackContent);
      // Cache the mock analysis
      this.analysisCache.set(contentHash, {
        analysis,
        timestamp: Date.now(),
        hitCount: 0,
      });
      this.evictOldestEntries();
      console.log(`[AI Service] Mock analysis generated and cached for hash ${contentHash.substring(0, 8)}...`);
      return analysis;
    }

    try {
      const startTime = Date.now();
      const response = await this.openai!.chat.completions.create({
        model: config.openai.model,
        temperature: 0.7,
        messages: [
          {
            role: 'system',
            content: `You are an expert feedback analysis assistant. Analyze user feedback and provide structured analysis.
            
Respond with a JSON object containing:
- summary: Brief 1-2 sentence summary
- sentiment: One of 'positive', 'negative', 'neutral', 'mixed'
- tags: Array of 2-5 relevant tags
- priority: One of 'low', 'medium', 'high', 'critical'
- recommendedAction: One sentence action to take
- confidence: Number between 0 and 1 indicating confidence in the analysis

Ensure the response is valid JSON.`,
          },
          {
            role: 'user',
            content: `Please analyze this feedback: "${feedbackContent}"`,
          },
        ],
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      // Parse JSON response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to parse JSON from response');
      }

      const analysis = JSON.parse(jsonMatch[0]);

      const duration = Date.now() - startTime;

      const result = {
        summary: analysis.summary || '',
        sentiment: analysis.sentiment || 'neutral',
        tags: Array.isArray(analysis.tags) ? analysis.tags : [],
        priority: analysis.priority || 'medium',
        recommendedAction: analysis.recommendedAction || '',
        confidence: analysis.confidence || 0.5,
      };

      // Cache the result
      this.analysisCache.set(contentHash, {
        analysis: result,
        timestamp: Date.now(),
        hitCount: 0,
      });
      this.evictOldestEntries();

      // Log AI request metadata (without raw content)
      console.log(
        `[AI Service] Analysis complete - Model: ${config.openai.model}, Duration: ${duration}ms, Cache size: ${this.analysisCache.size}`
      );

      return result;
    } catch (error) {
      console.error('AI analysis error:', error);
      throw error;
    }
  }

  /**
   * Get cache statistics for monitoring
   */
  public getCacheStats(): {
    size: number;
    maxSize: number;
    entries: Array<{ hash: string; hitCount: number; age: number }>;
  } {
    const entries = Array.from(this.analysisCache.entries()).map(([hash, cached]) => ({
      hash: hash.substring(0, 8),
      hitCount: cached.hitCount,
      age: Date.now() - cached.timestamp,
    }));

    return {
      size: this.analysisCache.size,
      maxSize: this.maxCacheSize,
      entries,
    };
  }
}

export default new AIService();
