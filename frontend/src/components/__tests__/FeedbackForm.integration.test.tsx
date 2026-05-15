import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeedbackForm } from '../FeedbackForm';
import * as api from '../../services/api';

vi.mock('../../services/api');
vi.mock('../../store/feedbackStore', () => ({
  useFeedbackStore: () => ({
    addFeedback: vi.fn(),
  }),
}));

describe('FeedbackForm Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render form with required fields', () => {
    render(<FeedbackForm />);

    expect(screen.getByLabelText(/content/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
  });

  it('should handle form validation', async () => {
    const user = userEvent.setup();
    render(<FeedbackForm />);

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    // Should show validation error for empty content
    await waitFor(() => {
      expect(screen.getByText(/required/i)).toBeInTheDocument();
    });
  });

  it('should submit form with valid data', async () => {
    const mockResponse = {
      feedback: { id: '1', content: 'Test', createdAt: new Date(), updatedAt: new Date(), userId: undefined, email: undefined },
      analysis: {
        id: 'a1',
        feedbackId: '1',
        summary: 'Summary',
        sentiment: 'positive' as const,
        tags: ['general-feedback'],
        priority: 'medium' as const,
        recommendedAction: 'Action',
        confidence: 0.8,
        createdAt: new Date(),
      },
    };

    vi.mocked(api.feedbackApi.submitFeedback).mockResolvedValue(mockResponse);

    const user = userEvent.setup();
    const onSuccess = vi.fn();
    render(<FeedbackForm onSuccess={onSuccess} />);

    const contentInput = screen.getByLabelText(/content/i);
    await user.type(contentInput, 'This is a test feedback message');

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(api.feedbackApi.submitFeedback).toHaveBeenCalled();
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it('should display error on submission failure', async () => {
    const errorMessage = 'Failed to submit feedback';
    vi.mocked(api.feedbackApi.submitFeedback).mockRejectedValue(new Error(errorMessage));

    const user = userEvent.setup();
    render(<FeedbackForm />);

    const contentInput = screen.getByLabelText(/content/i);
    await user.type(contentInput, 'This is a test feedback message');

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });
});
