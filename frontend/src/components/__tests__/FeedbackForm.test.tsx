import { describe, it, expect, vitest, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeedbackForm } from '../FeedbackForm';
import * as api from '../../services/api';

// Mock the API
vitest.mock('../../services/api', () => ({
  feedbackApi: {
    submitFeedback: vitest.fn(),
  },
}));

describe('FeedbackForm', () => {
  beforeEach(() => {
    vitest.clearAllMocks();
  });

  it('renders the form with textarea and email input', () => {
    render(<FeedbackForm />);

    expect(screen.getByLabelText(/Your Feedback/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email \(optional\)/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit & Analyze/i })).toBeInTheDocument();
  });

  it('disables submit button when content is less than 10 characters', async () => {
    render(<FeedbackForm />);

    const textarea = screen.getByLabelText(/Your Feedback/i) as HTMLTextAreaElement;
    const submitButton = screen.getByRole('button', { name: /Submit & Analyze/i });

    expect(submitButton).toBeDisabled();

    await userEvent.type(textarea, 'short');
    expect(submitButton).toBeDisabled();

    await userEvent.clear(textarea);
    await userEvent.type(textarea, 'This is valid feedback');
    expect(submitButton).not.toBeDisabled();
  });

  it('displays error message on submission failure', async () => {
    const mockError = new Error('Network error');
    (api.feedbackApi.submitFeedback as any).mockRejectedValue(mockError);

    render(<FeedbackForm />);

    const textarea = screen.getByLabelText(/Your Feedback/i);
    const submitButton = screen.getByRole('button', { name: /Submit & Analyze/i });

    await userEvent.type(textarea, 'This is test feedback for error handling');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Network error/i)).toBeInTheDocument();
    });
  });

  it('clears form on successful submission', async () => {
    const mockResponse = {
      feedback: {
        id: '123',
        content: 'This is test feedback for error handling',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      analysis: {
        id: 'a123',
        feedbackId: '123',
        summary: 'Test summary',
        sentiment: 'positive' as const,
        tags: ['test'],
        priority: 'medium' as const,
        recommendedAction: 'Test action',
        confidence: 0.9,
        createdAt: new Date(),
      },
    };

    (api.feedbackApi.submitFeedback as any).mockResolvedValue(mockResponse);

    const onSuccess = vitest.fn();
    render(<FeedbackForm onSuccess={onSuccess} />);

    const textarea = screen.getByLabelText(/Your Feedback/i) as HTMLTextAreaElement;
    const emailInput = screen.getByLabelText(/Email \(optional\)/i) as HTMLInputElement;
    const submitButton = screen.getByRole('button', { name: /Submit & Analyze/i });

    await userEvent.type(textarea, 'This is test feedback for error handling');
    await userEvent.type(emailInput, 'test@example.com');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(textarea.value).toBe('');
      expect(emailInput.value).toBe('');
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it('shows loading state while submitting', async () => {
    const mockResponse = {
      feedback: {
        id: '123',
        content: 'This is test feedback',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      analysis: null,
    };

    (api.feedbackApi.submitFeedback as any).mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => resolve(mockResponse), 100);
        })
    );

    render(<FeedbackForm />);

    const textarea = screen.getByLabelText(/Your Feedback/i);
    const submitButton = screen.getByRole('button', { name: /Submit & Analyze/i });

    await userEvent.type(textarea, 'This is test feedback for loading');
    await userEvent.click(submitButton);

    expect(submitButton).toHaveTextContent(/Analyzing.../i);
    expect(submitButton).toBeDisabled();

    await waitFor(() => {
      expect(submitButton).toHaveTextContent(/Submit & Analyze/i);
    });
  });

  it('displays character count', async () => {
    render(<FeedbackForm />);

    const textarea = screen.getByLabelText(/Your Feedback/i);

    expect(screen.getByText(/0\/5000/)).toBeInTheDocument();

    await userEvent.type(textarea, 'Hello');

    expect(screen.getByText(/5\/5000/)).toBeInTheDocument();
  });
});
