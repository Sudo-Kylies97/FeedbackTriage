import { v4 as uuidv4 } from 'uuid';
import db from '../db/database';
import { FeedbackAnalysis } from '../../../shared/types';

export class AnalysisModel {
  private tableName = 'feedback_analysis';

  private parseTags(tags: any): string[] {
    if (!tags) return [];
    if (Array.isArray(tags)) return tags;
    if (typeof tags === 'string') {
      try {
        return JSON.parse(tags);
      } catch {
        return [tags];
      }
    }
    return [];
  }

  public async create(feedbackId: string, analysis: Omit<FeedbackAnalysis, 'id' | 'createdAt'>): Promise<FeedbackAnalysis> {
    const id = uuidv4();
    const now = new Date();

    const query = `
      INSERT INTO ${this.tableName} 
        (id, feedback_id, summary, sentiment, tags, priority, recommended_action, confidence, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING 
        id, 
        feedback_id as "feedbackId", 
        summary, 
        sentiment, 
        tags, 
        priority, 
        recommended_action as "recommendedAction", 
        confidence, 
        created_at as "createdAt"
    `;

    const result = await db.query<FeedbackAnalysis>(query, [
      id,
      feedbackId,
      analysis.summary,
      analysis.sentiment,
      JSON.stringify(analysis.tags),
      analysis.priority,
      analysis.recommendedAction,
      analysis.confidence,
      now,
    ]);

    return {
      ...result.rows[0],
      tags: this.parseTags(result.rows[0].tags),
    };
  }

  public async findByFeedbackId(feedbackId: string): Promise<FeedbackAnalysis | null> {
    const query = `
      SELECT 
        id, 
        feedback_id as "feedbackId", 
        summary, 
        sentiment, 
        tags, 
        priority, 
        recommended_action as "recommendedAction", 
        confidence, 
        created_at as "createdAt"
      FROM ${this.tableName}
      WHERE feedback_id = $1
      LIMIT 1
    `;

    const result = await db.query<FeedbackAnalysis>(query, [feedbackId]);
    if (result.rows[0]) {
      result.rows[0].tags = this.parseTags(result.rows[0].tags);
    }
    return result.rows[0] || null;
  }

  public async findAll(limit: number = 100, offset: number = 0): Promise<FeedbackAnalysis[]> {
    const query = `
      SELECT 
        id, 
        feedback_id as "feedbackId", 
        summary, 
        sentiment, 
        tags, 
        priority, 
        recommended_action as "recommendedAction", 
        confidence, 
        created_at as "createdAt"
      FROM ${this.tableName}
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;

    const result = await db.query<FeedbackAnalysis>(query, [limit, offset]);
    result.rows.forEach((row: FeedbackAnalysis) => {
      row.tags = this.parseTags(row.tags);
    });
    return result.rows;
  }

  public async findByPriority(priority: string): Promise<FeedbackAnalysis[]> {
    const query = `
      SELECT 
        id, 
        feedback_id as "feedbackId", 
        summary, 
        sentiment, 
        tags, 
        priority, 
        recommended_action as "recommendedAction", 
        confidence, 
        created_at as "createdAt"
      FROM ${this.tableName}
      WHERE priority = $1
      ORDER BY created_at DESC
    `;

    const result = await db.query<FeedbackAnalysis>(query, [priority]);
    result.rows.forEach((row: FeedbackAnalysis) => {
      row.tags = this.parseTags(row.tags);
    });
    return result.rows;
  }

  public async findBySentiment(sentiment: string, limit: number = 100, offset: number = 0): Promise<FeedbackAnalysis[]> {
    const query = `
      SELECT 
        id, 
        feedback_id as "feedbackId", 
        summary, 
        sentiment, 
        tags, 
        priority, 
        recommended_action as "recommendedAction", 
        confidence, 
        created_at as "createdAt"
      FROM ${this.tableName}
      WHERE sentiment = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await db.query<FeedbackAnalysis>(query, [sentiment, limit, offset]);
    result.rows.forEach((row: FeedbackAnalysis) => {
      row.tags = this.parseTags(row.tags);
    });
    return result.rows;
  }

  public async findByTag(tag: string, limit: number = 100, offset: number = 0): Promise<FeedbackAnalysis[]> {
    const query = `
      SELECT 
        id, 
        feedback_id as "feedbackId", 
        summary, 
        sentiment, 
        tags, 
        priority, 
        recommended_action as "recommendedAction", 
        confidence, 
        created_at as "createdAt"
      FROM ${this.tableName}
      WHERE tags::text ILIKE $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await db.query<FeedbackAnalysis>(query, [`%${tag}%`, limit, offset]);
    result.rows.forEach((row: FeedbackAnalysis) => {
      row.tags = this.parseTags(row.tags);
    });
    return result.rows;
  }
  public async findByFilters(
    sentiment?: string,
    tag?: string,
    limit: number = 100,
    offset: number = 0
  ): Promise<FeedbackAnalysis[]> {
    let query = `
      SELECT 
        id, 
        feedback_id as "feedbackId", 
        summary, 
        sentiment, 
        tags, 
        priority, 
        recommended_action as "recommendedAction", 
        confidence, 
        created_at as "createdAt"
      FROM ${this.tableName}
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramIndex = 1;

    if (sentiment) {
      query += ` AND sentiment = $${paramIndex}`;
      params.push(sentiment);
      paramIndex++;
    }

    if (tag) {
      query += ` AND tags::text ILIKE $${paramIndex}`;
      params.push(`%${tag}%`);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const result = await db.query<FeedbackAnalysis>(query, params);
    result.rows.forEach((row: FeedbackAnalysis) => {
      row.tags = this.parseTags(row.tags);
    });
    return result.rows;
  }
}

export default new AnalysisModel();
