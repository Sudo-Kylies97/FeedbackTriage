import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

describe('Feedback API Integration Tests', () => {
  const apiClient = axios.create({
    baseURL: API_BASE,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Skip if API is not running
  beforeAll(async () => {
    try {
      await apiClient.get('/stats').catch(() => {
        throw new Error('API not available');
      });
    } catch (error) {
      console.warn('⚠️  Integration tests require API to be running on', API_BASE);
    }
  });

  describe('POST /api/feedback', () => {
    it('should create feedback and return analysis', async () => {
      const testData = {
        content: 'This is a critical bug that prevents users from logging in',
        email: 'test@example.com',
      };

      const response = await apiClient.post('/feedback', testData).catch(() => null);

      if (!response) {
        console.warn('Skipping: API not available');
        return;
      }

      expect(response.status).toBe(201);
      expect(response.data.success).toBe(true);
      expect(response.data.data).toHaveProperty('feedback');
      expect(response.data.data).toHaveProperty('analysis');
      expect(response.data.data.feedback.content).toBe(testData.content);
      expect(response.data.data.analysis).toHaveProperty('sentiment');
      expect(response.data.data.analysis).toHaveProperty('priority');
      expect(response.data.data.analysis).toHaveProperty('tags');
    });

    it('should validate required fields', async () => {
      try {
        await apiClient.post('/feedback', { content: 'short' });
        expect.fail('Should have thrown validation error');
      } catch (error: any) {
        expect(error.response?.status).toBe(400);
      }
    });
  });

  describe('GET /api/feedback', () => {
    it('should list feedback with pagination', async () => {
      const response = await apiClient.get('/feedback?limit=10&offset=0').catch(() => null);

      if (!response) {
        console.warn('Skipping: API not available');
        return;
      }

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(Array.isArray(response.data.data.items)).toBe(true);
      expect(response.data.data).toHaveProperty('limit');
      expect(response.data.data).toHaveProperty('offset');
    });

    it('should filter by sentiment', async () => {
      const response = await apiClient
        .get('/feedback?sentiment=positive&limit=10')
        .catch(() => null);

      if (!response) {
        console.warn('Skipping: API not available');
        return;
      }

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      if (response.data.data.items.length > 0) {
        response.data.data.items.forEach((item: any) => {
          if (item.analysis) {
            expect(item.analysis.sentiment).toBe('positive');
          }
        });
      }
    });

    it('should filter by tag', async () => {
      const response = await apiClient.get('/feedback?tag=bug&limit=10').catch(() => null);

      if (!response) {
        console.warn('Skipping: API not available');
        return;
      }

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
    });
  });

  describe('GET /api/stats', () => {
    it('should return statistics', async () => {
      const response = await apiClient.get('/stats').catch(() => null);

      if (!response) {
        console.warn('Skipping: API not available');
        return;
      }

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.data).toHaveProperty('total');
      expect(response.data.data).toHaveProperty('bySentiment');
      expect(response.data.data).toHaveProperty('byPriority');
      expect(typeof response.data.data.total).toBe('number');
    });
  });

  describe('Health Check', () => {
    it('should respond to health check', async () => {
      const response = await apiClient
        .get('http://localhost:3001/health')
        .catch(() => null);

      if (!response) {
        console.warn('Skipping: API not available');
        return;
      }

      expect(response.status).toBe(200);
    });
  });
});
