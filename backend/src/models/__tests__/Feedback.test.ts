import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import db from '../../db/database';
import feedbackModel from '../Feedback';
import { CreateFeedbackRequest } from '../../../../shared/types';

describe('Feedback Model', () => {
  beforeAll(async () => {
    // Initialize test database
  });

  afterAll(async () => {
    await db.close();
  });

  it('should create feedback', async () => {
    const request: CreateFeedbackRequest = {
      content: 'This is test feedback that needs to be long enough',
      email: 'test@example.com',
    };

    const feedback = await feedbackModel.create(request);

    expect(feedback).toBeDefined();
    expect(feedback.content).toBe(request.content);
    expect(feedback.email).toBe(request.email);
  });

  it('should find feedback by id', async () => {
    const request: CreateFeedbackRequest = {
      content: 'Another test feedback for finding',
    };

    const created = await feedbackModel.create(request);
    const found = await feedbackModel.findById(created.id);

    expect(found).toBeDefined();
    expect(found?.id).toBe(created.id);
  });

  it('should return null for non-existent feedback', async () => {
    const found = await feedbackModel.findById('non-existent-id');
    expect(found).toBeNull();
  });
});
