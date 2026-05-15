import React from 'react';
import type { FeedbackAnalysis } from 'shared/types';
import { Badge } from './Badge';
import '../styles/AnalysisCard.css';

interface AnalysisCardProps {
  analysis: FeedbackAnalysis | null;
  loading?: boolean;
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({ analysis, loading = false }) => {
  if (loading) {
    return <div className="analysis-card loading">Analyzing with AI...</div>;
  }

  if (!analysis) {
    return null;
  }

  return (
    <div className="analysis-card">
      <div className="analysis-header">
        <h3>AI Analysis</h3>
        <div className="confidence">
          <span className="label">Confidence:</span>
          <span className="value">{(analysis.confidence * 100).toFixed(0)}%</span>
        </div>
      </div>

      <div className="analysis-content">
        <div className="section">
          <h4>Summary</h4>
          <p>{analysis.summary}</p>
        </div>

        <div className="section tags-section">
          <h4>Tags</h4>
          <div className="tags">
            {analysis.tags.map((tag) => (
              <Badge key={tag} type="tag" label={tag} />
            ))}
          </div>
        </div>

        <div className="section metadata">
          <div className="metadata-item">
            <span className="label">Sentiment:</span>
            <Badge type="sentiment" label={analysis.sentiment} className={analysis.sentiment} />
          </div>
          <div className="metadata-item">
            <span className="label">Priority:</span>
            <Badge type="priority" label={analysis.priority} className={analysis.priority} />
          </div>
        </div>

        <div className="section">
          <h4>Recommended Action</h4>
          <p className="action">{analysis.recommendedAction}</p>
        </div>
      </div>
    </div>
  );
};
