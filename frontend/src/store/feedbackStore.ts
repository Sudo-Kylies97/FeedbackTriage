import { create } from 'zustand';
import type { Feedback, FeedbackAnalysis } from 'shared/types';

interface FeedbackState {
  // State
  feedbackList: Array<{ feedback: Feedback; analysis: FeedbackAnalysis | null }>;
  selectedFeedback: { feedback: Feedback; analysis: FeedbackAnalysis | null } | null;
  loading: boolean;
  error: string | null;
  stats: {
    total: number;
    bySentiment: Record<string, number>;
    byPriority: Record<string, number>;
  } | null;

  // Actions
  setFeedbackList: (
    list: Array<{ feedback: Feedback; analysis: FeedbackAnalysis | null }>
  ) => void;
  selectFeedback: (
    item: { feedback: Feedback; analysis: FeedbackAnalysis | null } | null
  ) => void;
  addFeedback: (
    feedback: Feedback,
    analysis: FeedbackAnalysis
  ) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setStats: (
    stats: {
      total: number;
      bySentiment: Record<string, number>;
      byPriority: Record<string, number>;
    } | null
  ) => void;
  reset: () => void;
}

export const useFeedbackStore = create<FeedbackState>((set) => ({
  feedbackList: [],
  selectedFeedback: null,
  loading: false,
  error: null,
  stats: null,

  setFeedbackList: (list) => set({ feedbackList: list }),
  selectFeedback: (item) => set({ selectedFeedback: item }),
  addFeedback: (feedback, analysis) =>
    set((state) => ({
      feedbackList: [
        { feedback, analysis },
        ...state.feedbackList,
      ],
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setStats: (stats) => set({ stats }),
  reset: () =>
    set({
      feedbackList: [],
      selectedFeedback: null,
      loading: false,
      error: null,
      stats: null,
    }),
}));
