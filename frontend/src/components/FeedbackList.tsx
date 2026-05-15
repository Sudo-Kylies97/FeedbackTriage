import React, { useEffect, useState } from 'react';
import { useFeedbackList } from '../hooks/useFeedback';
import { useFeedbackStore } from '../store/feedbackStore';
import type { Feedback, FeedbackAnalysis } from 'shared/types';
import { Badge } from './Badge';
import '../styles/FeedbackList.css';

interface FeedbackListProps {
  onSelectFeedback?: (item: { feedback: Feedback; analysis: FeedbackAnalysis | null }) => void;
}

export const FeedbackList: React.FC<FeedbackListProps> = ({ onSelectFeedback }) => {
  const feedbackList = useFeedbackStore((state) => state.feedbackList);
  const selectedFeedback = useFeedbackStore((state) => state.selectedFeedback);
  const selectFeedback = useFeedbackStore((state) => state.selectFeedback);
  const { fetch, loading, error } = useFeedbackList();

  const [page, setPage] = useState(0);
  const pageSize = 20;
  const [selectedSentiment, setSelectedSentiment] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  useEffect(() => {
    // Reset page when filters change
    setPage(0);
  }, [selectedSentiment, selectedTag]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set('limit', pageSize.toString());
    params.set('offset', (page * pageSize).toString());
    if (selectedSentiment) params.set('sentiment', selectedSentiment);
    if (selectedTag) params.set('tag', selectedTag);

    fetch(params.toString());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, selectedSentiment, selectedTag]);

  const handleSelect = (item: { feedback: Feedback; analysis: FeedbackAnalysis | null }) => {
    selectFeedback(item);
    onSelectFeedback?.(item);
  };

  const sentimentOptions = ['positive', 'negative', 'neutral', 'mixed'];
  const commonTags = ['feature-request', 'bug', 'ui-ux', 'performance', 'general-feedback'];

  if (loading && feedbackList.length === 0) {
    return <div className="feedback-list loading">Loading feedback...</div>;
  }

  if (error) {
    return <div className="feedback-list error">Error: {error}</div>;
  }

  return (
    <div className="feedback-list">
      <div className="feedback-list-header">
        <h3>Recent Feedback</h3>
        <div className="controls-info">
          {(selectedSentiment || selectedTag) && (
            <span className="filter-info">
              Filtered by {selectedSentiment && `sentiment: ${selectedSentiment}`}
              {selectedSentiment && selectedTag && ' & '}
              {selectedTag && `tag: ${selectedTag}`}
            </span>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-group">
          <label>Sentiment:</label>
          <div className="filter-options">
            <Badge
              type="sentiment"
              label="All"
              onClick={() => setSelectedSentiment(null)}
              className={`filter-badge ${!selectedSentiment ? 'active' : ''}`}
            />
            {sentimentOptions.map((sentiment) => (
              <Badge
                key={sentiment}
                type="sentiment"
                label={sentiment}
                onClick={() => setSelectedSentiment(sentiment)}
                className={`filter-badge ${selectedSentiment === sentiment ? 'active' : ''}`}
              />
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label>Tags:</label>
          <div className="filter-options">
            <Badge
              type="tag"
              label="All"
              onClick={() => setSelectedTag(null)}
              className={`filter-badge ${!selectedTag ? 'active' : ''}`}
            />
            {commonTags.map((tag) => (
              <Badge
                key={tag}
                type="tag"
                label={tag}
                onClick={() => setSelectedTag(tag)}
                className={`filter-badge ${selectedTag === tag ? 'active' : ''}`}
              />
            ))}
          </div>
        </div>
      </div>

      {feedbackList.length === 0 ? (
        <div className="empty">No feedback found. Try a different filter!</div>
      ) : (
        <>
          <div className="list-container">
            {feedbackList.map(({ feedback, analysis }) => (
              <div
                key={feedback.id}
                className={`feedback-item ${selectedFeedback?.feedback?.id === feedback.id ? 'selected' : ''}`}
                onClick={() => handleSelect({ feedback, analysis })}
              >
                <div className="feedback-content">
                  <p className="content">{feedback.content.substring(0, 100)}...</p>
                  {feedback.email && <p className="email">{feedback.email}</p>}
                </div>

                {analysis && (
                  <div className="feedback-meta">
                    <Badge
                      type="priority"
                      label={analysis.priority}
                      className={`priority-badge ${analysis.priority}`}
                    />
                    <Badge
                      type="sentiment"
                      label={analysis.sentiment}
                      className={`sentiment-badge ${analysis.sentiment}`}
                    />
                  </div>
                )}

                <span className="date">
                  {new Date(feedback.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="pagination">
            <button
              disabled={page === 0 || loading}
              onClick={() => setPage(page - 1)}
              className="pagination-btn"
            >
              Previous
            </button>
            <span className="page-info">
              Page {page + 1} (showing {feedbackList.length} items)
            </span>
            <button
              disabled={feedbackList.length < pageSize || loading}
              onClick={() => setPage(page + 1)}
              className="pagination-btn"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};
