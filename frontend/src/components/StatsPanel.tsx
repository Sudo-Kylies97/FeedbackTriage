import React, { useEffect } from 'react';
import { useStats } from '../hooks/useFeedback';
import { useFeedbackStore } from '../store/feedbackStore';
import '../styles/Stats.css';

export const StatsPanel: React.FC = () => {
  const stats = useFeedbackStore((state) => state.stats);
  const { fetch, loading } = useStats();

  useEffect(() => {
    fetch();
  }, []);

  if (loading && !stats) {
    return <div className="stats-panel loading">Loading statistics...</div>;
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="stats-panel">
      <h3>Feedback Statistics</h3>

      <div className="stat-grid">
        <div className="stat-card total">
          <span className="value">{stats.total}</span>
          <span className="label">Total Feedback</span>
        </div>
      </div>

      <div className="stat-section">
        <h4>By Sentiment</h4>
        <div className="stat-list">
          {Object.entries(stats.bySentiment).map(([sentiment, count]) => (
            <div key={sentiment} className="stat-bar">
              <span className={`sentiment-label ${sentiment}`}>{sentiment}</span>
              <div className="bar-container">
                <div
                  className="bar-fill"
                  style={{
                    width: `${stats.total > 0 ? (count / stats.total) * 100 : 0}%`,
                  }}
                />
              </div>
              <span className="count">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="stat-section">
        <h4>By Priority</h4>
        <div className="stat-list">
          {Object.entries(stats.byPriority)
            .sort(([_, a], [__, b]) => b - a)
            .map(([priority, count]) => (
              <div key={priority} className="stat-bar">
                <span className={`priority-label ${priority}`}>{priority}</span>
                <div className="bar-container">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${stats.total > 0 ? (count / stats.total) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="count">{count}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
