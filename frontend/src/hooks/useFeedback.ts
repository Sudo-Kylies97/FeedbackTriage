import { useCallback, useState } from 'react';
import { feedbackApi } from '../services/api';
import { useFeedbackStore } from '../store/feedbackStore';
import type { CreateFeedbackRequest } from 'shared/types';

export const useFeedbackSubmit = () => {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const addFeedback = useFeedbackStore((state) => state.addFeedback);

  const submit = async (data: CreateFeedbackRequest) => {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const result = await feedbackApi.submitFeedback(data);
      addFeedback(result.feedback, result.analysis);
      return result;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to submit feedback';
      setSubmitError(message);
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  return { submit, submitting, error: submitError };
};

export const useFeedbackList = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setFeedbackList = useFeedbackStore((state) => state.setFeedbackList);

  const fetch = useCallback(async (queryParams?: string) => {
    setLoading(true);
    setError(null);

    try {
      const data = await feedbackApi.listFeedback(queryParams);
      setFeedbackList(data?.items || []);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch feedback';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setFeedbackList]);

  return { fetch, loading, error };
};

export const useStats = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setStats = useFeedbackStore((state) => state.setStats);

  const fetch = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await feedbackApi.getStats();
      setStats(data ?? null);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch stats';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { fetch, loading, error };
};
