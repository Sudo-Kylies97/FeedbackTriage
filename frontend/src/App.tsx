import React, { useState } from 'react';
import { FeedbackForm } from './components/FeedbackForm';
import { AnalysisCard } from './components/AnalysisCard';
import { FeedbackList } from './components/FeedbackList';
import { StatsPanel } from './components/StatsPanel';
import { useFeedbackStore } from './store/feedbackStore';
import type { Feedback, FeedbackAnalysis } from 'shared/types';
import './styles/App.css';

export const App: React.FC = () => {
  const selectedFeedback = useFeedbackStore((state) => state.selectedFeedback);
  const [showStats, setShowStats] = useState(false);

  const handleFeedbackSelect = (item: {
    feedback: Feedback;
    analysis: FeedbackAnalysis | null;
  }) => {
    // Used to update the selected feedback
  };

  const handleSubmitSuccess = () => {
    // Could show a toast notification here
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🎯 Feedback Triage</h1>
        </div>
        <button
          className="stats-toggle"
          onClick={() => setShowStats(!showStats)}
        >
          {showStats ? 'Hide' : 'Show'} Stats
        </button>
      </header>

      <main className="app-main">
        <div className="container">
          <div className="layout">
            {/* Left Column: Form & Analysis */}
            <div className="left-column">
              <section className="section">
                <FeedbackForm onSuccess={handleSubmitSuccess} />
                {selectedFeedback && (
                  <AnalysisCard analysis={selectedFeedback.analysis} />
                )}
              </section>
            </div>

            {/* Right Column: List & Stats */}
            <div className="right-column">
              <section className="section">
                <FeedbackList onSelectFeedback={handleFeedbackSelect} />
              </section>

              {showStats && (
                <section className="section">
                  <StatsPanel />
                </section>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>© 2026 Feedback Triage.</p>
      </footer>
    </div>
  );
};
