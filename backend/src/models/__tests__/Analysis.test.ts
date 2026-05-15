import { describe, it, expect } from 'vitest';
import { AnalysisModel } from '../Analysis';

describe('Analysis Model - parseTags', () => {
  const analysisModel = new AnalysisModel();

  // Access the private parseTags method through type casting
  const parseTags = (tags: any) => {
    return (analysisModel as any).parseTags(tags);
  };

  describe('parseTags', () => {
    it('should return empty array for null or undefined', () => {
      expect(parseTags(null)).toEqual([]);
      expect(parseTags(undefined)).toEqual([]);
    });

    it('should return array as-is if already an array', () => {
      const tags = ['bug', 'feature-request'];
      expect(parseTags(tags)).toEqual(tags);
    });

    it('should parse JSON string to array', () => {
      const jsonString = '["bug", "feature-request"]';
      expect(parseTags(jsonString)).toEqual(['bug', 'feature-request']);
    });

    it('should handle plain string by wrapping in array', () => {
      expect(parseTags('bug')).toEqual(['bug']);
    });

    it('should handle invalid JSON by wrapping in array', () => {
      const invalidJson = 'not valid json';
      expect(parseTags(invalidJson)).toEqual([invalidJson]);
    });

    it('should handle edge case of "g in JSON"', () => {
      // This was the original error case
      const badJson = 'getting error';
      expect(parseTags(badJson)).toEqual([badJson]);
    });
  });
});
