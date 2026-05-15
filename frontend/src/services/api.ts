import axios from 'axios';
import type { Feedback, FeedbackAnalysis, CreateFeedbackRequest, ApiResponse } from 'shared/types';

// Detect API base URL based on environment
const getApiBase = () => {
  if (typeof window === 'undefined') {
    return '/api'; // SSR fallback
  }
  
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  // In local development or when accessing via localhost, use port 3001
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `${protocol}//localhost:3001/api`;
  }
  
  // In Docker or other environments, construct URL with backend port
  return `${protocol}//${hostname}:3001/api`;
};

const API_BASE = getApiBase();

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});


export const feedbackApi = {

  // Submit new feedback
  submitFeedback: async (
    data: CreateFeedbackRequest
  ): Promise<{ feedback: Feedback; analysis: FeedbackAnalysis }> => {
      console.log(`API client initialized with base URL: ${API_BASE}`);
    const response = await apiClient.post<
      ApiResponse<{ feedback: Feedback; analysis: FeedbackAnalysis }>
    >('/feedback', data);
    return response.data.data!;
  },

  // Get single feedback with analysis
  getFeedback: async (
    id: string
  ): Promise<{ feedback: Feedback; analysis: FeedbackAnalysis | null }> => {
    const response = await apiClient.get<
      ApiResponse<{ feedback: Feedback; analysis: FeedbackAnalysis | null }>
    >(`/feedback/${id}`);
    return response.data.data!;
  },

  // Get all feedback with pagination and filtering
  listFeedback: async (
    queryParams?: string
  ): Promise<{
    items: Array<{ feedback: Feedback; analysis: FeedbackAnalysis | null }>;
    limit: number;
    offset: number;
    filters?: { sentiment: string | null; tag: string | null };
  }> => {

    console.log(`API client initialized with base URL: ${API_BASE}`);
    const url = queryParams ? `/feedback?${queryParams}` : '/feedback';
    const response = await apiClient.get<
      ApiResponse<{
        items: Array<{ feedback: Feedback; analysis: FeedbackAnalysis | null }>;
        limit: number;
        offset: number;
        filters?: { sentiment: string | null; tag: string | null };
      }>
    >(url);
    return response.data.data!;
  },

  // Get high priority feedback
  getHighPriority: async (): Promise<
    Array<{ feedback: Feedback; analysis: FeedbackAnalysis }>
  > => {
    const response = await apiClient.get<
      ApiResponse<Array<{ feedback: Feedback; analysis: FeedbackAnalysis }>>
    >('/feedback/priority/high');
    return response.data.data!;
  },

  // Get statistics
  getStats: async (): Promise<{
    total: number;
    bySentiment: Record<string, number>;
    byPriority: Record<string, number>;
  }> => {
    const response = await apiClient.get<
      ApiResponse<{
        total: number;
        bySentiment: Record<string, number>;
        byPriority: Record<string, number>;
      }>
    >('/stats');
    return response.data.data!;
  },
};
