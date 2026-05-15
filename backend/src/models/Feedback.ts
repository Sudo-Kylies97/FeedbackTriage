import { v4 as uuidv4 } from 'uuid';
import db from '../db/database';
import { Feedback, CreateFeedbackRequest } from '../../../shared/types';

export class FeedbackModel {
  private tableName = 'feedback';

  public async create(request: CreateFeedbackRequest): Promise<Feedback> {
    const id = uuidv4();
    const now = new Date();

    const query = `
      INSERT INTO ${this.tableName} (id, content, user_id, email, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, content, user_id as "userId", email, created_at as "createdAt", updated_at as "updatedAt"
    `;

    const result = await db.query<Feedback>(query, [
      id,
      request.content,
      request.userId || null,
      request.email || null,
      now,
      now,
    ]);

    return result.rows[0];
  }

  public async findById(id: string): Promise<Feedback | null> {
    const query = `
      SELECT id, content, user_id as "userId", email, created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE id = $1
    `;

    const result = await db.query<Feedback>(query, [id]);
    return result.rows[0] || null;
  }

  public async findAll(limit: number = 100, offset: number = 0): Promise<Feedback[]> {
    const query = `
      SELECT id, content, user_id as "userId", email, created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;

    const result = await db.query<Feedback>(query, [limit, offset]);
    return result.rows;
  }

  public async count(): Promise<number> {
    const result = await db.query<{ count: string }>(`SELECT COUNT(*) as count FROM ${this.tableName}`);
    return parseInt(result.rows[0].count, 10);
  }

  public async delete(id: string): Promise<boolean> {
    const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
    const result = await db.query(query, [id]);
    return result.rowCount ? result.rowCount > 0 : false;
  }
}

export default new FeedbackModel();
