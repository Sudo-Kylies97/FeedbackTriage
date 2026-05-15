import { describe, it, expect, vi } from 'vitest';
import aiService from '../AIService';

describe('AIService', () => {
  describe('analyzeFeedback', () => {
    it('should generate mock analysis when API key is not set', async () => {
      // This test uses mock mode since OPENAI_API_KEY is typically not set in tests
      const result = await aiService.analyzeFeedback('I have a bug with the login feature');

      expect(result).toHaveProperty('summary');
      expect(result).toHaveProperty('sentiment');
      expect(result).toHaveProperty('tags');
      expect(result).toHaveProperty('priority');
      expect(result).toHaveProperty('recommendedAction');
      expect(result).toHaveProperty('confidence');

      expect(['positive', 'negative', 'neutral', 'mixed']).toContain(result.sentiment);
      expect(['low', 'medium', 'high', 'critical']).toContain(result.priority);
      expect(Array.isArray(result.tags)).toBe(true);
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });

    it('should detect bug tag when feedback contains "bug"', async () => {
      const result = await aiService.analyzeFeedback('There is a critical bug in the system');
      expect(result.tags).toContain('bug');
    });

    it('should detect feature-request tag when feedback contains "feature"', async () => {
      const result = await aiService.analyzeFeedback('I would like a feature to export data');
      expect(result.tags).toContain('feature-request');
    });

    it('should add general-feedback tag if no other tags match', async () => {
      const result = await aiService.analyzeFeedback('This is just a general comment');
      expect(result.tags).toContain('general-feedback');
    });
  });
});
