import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AnalysisCard } from '../AnalysisCard';

describe('AnalysisCard', () => {
  const mockAnalysis = {
    id: 'a1',
    feedbackId: 'f1',
    summary: 'User reported a critical login issue',
    sentiment: 'negative' as const,
    tags: ['bug', 'critical'],
    priority: 'high' as const,
    recommendedAction: 'Investigate authentication service immediately',
    confidence: 0.95,
    createdAt: new Date(),
  };

  it('should return null when analysis is null', () => {
    const { container } = render(<AnalysisCard analysis={null} />);
    // When analysis is null, component returns null which means container is empty
    expect(container.innerHTML).toBe('');
  });

  it('should show loading state', () => {
    render(<AnalysisCard analysis={null} loading={true} />);
    expect(screen.getByText('Analyzing with AI...')).toBeInTheDocument();
  });

  it('should display analysis content', () => {
    render(<AnalysisCard analysis={mockAnalysis} />);

    expect(screen.getByText('AI Analysis')).toBeInTheDocument();
    expect(screen.getByText(mockAnalysis.summary)).toBeInTheDocument();
    expect(screen.getByText(mockAnalysis.recommendedAction)).toBeInTheDocument();
    expect(screen.getByText(`${(mockAnalysis.confidence * 100).toFixed(0)}%`)).toBeInTheDocument();
  });

  it('should display tags', () => {
    render(<AnalysisCard analysis={mockAnalysis} />);

    mockAnalysis.tags.forEach((tag) => {
      expect(screen.getByText(tag)).toBeInTheDocument();
    });
  });

  it('should display sentiment and priority badges', () => {
    render(<AnalysisCard analysis={mockAnalysis} />);

    expect(screen.getByText('negative')).toBeInTheDocument();
    expect(screen.getByText('high')).toBeInTheDocument();
  });
});
