import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFeedbackSubmit, useFeedbackList, useStats } from '../useFeedback';
import * as api from '../../services/api';

vi.mock('../../services/api');
vi.mock('../../store/feedbackStore', () => ({
  useFeedbackStore: (selector: any) => {
    const store = {
      addFeedback: vi.fn(),
      setFeedbackList: vi.fn(),
      setStats: vi.fn(),
    };
    return selector(store);
  },
}));

describe('useFeedbackSubmit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useFeedbackSubmit());

    expect(result.current.submitting).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should successfully submit feedback', async () => {
    const mockResponse = {
      feedback: { id: '1', content: 'Test', createdAt: new Date(), updatedAt: new Date(), userId: undefined, email: undefined },
      analysis: {
        id: 'a1',
        feedbackId: '1',
        summary: 'Summary',
        sentiment: 'positive' as const,
        tags: ['bug'],
        priority: 'high' as const,
        recommendedAction: 'Action',
        confidence: 0.9,
        createdAt: new Date(),
      },
    };

    vi.mocked(api.feedbackApi.submitFeedback).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useFeedbackSubmit());

    await act(async () => {
      await result.current.submit({ content: 'Test feedback' });
    });

    expect(result.current.submitting).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should handle submission errors', async () => {
    const errorMessage = 'Network error';
    vi.mocked(api.feedbackApi.submitFeedback).mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useFeedbackSubmit());

    await act(async () => {
      try {
        await result.current.submit({ content: 'Test' });
      } catch (e) {
        // Error is expected
      }
    });

    expect(result.current.error).toBe(errorMessage);
  });
});

describe('useFeedbackList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch feedback list', async () => {
    const mockData = {
      items: [
        {
          feedback: { id: '1', content: 'Test', createdAt: new Date(), updatedAt: new Date(), userId: undefined, email: undefined },
          analysis: null,
        },
      ],
      limit: 20,
      offset: 0,
      filters: { sentiment: null, tag: null },
    };

    vi.mocked(api.feedbackApi.listFeedback).mockResolvedValue(mockData);

    const { result } = renderHook(() => useFeedbackList());

    await act(async () => {
      await result.current.fetch();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should handle fetch errors gracefully', async () => {
    const errorMessage = 'Failed to fetch';
    vi.mocked(api.feedbackApi.listFeedback).mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useFeedbackList());

    await act(async () => {
      try {
        await result.current.fetch();
      } catch (e) {
        // Error is expected
      }
    });

    expect(result.current.error).toBe(errorMessage);
  });
});

describe('useStats', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch statistics', async () => {
    const mockStats = {
      total: 10,
      bySentiment: { positive: 5, negative: 3, neutral: 2, mixed: 0 },
      byPriority: { low: 2, medium: 4, high: 3, critical: 1 },
    };

    vi.mocked(api.feedbackApi.getStats).mockResolvedValue(mockStats);

    const { result } = renderHook(() => useStats());

    await act(async () => {
      await result.current.fetch();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });
});
