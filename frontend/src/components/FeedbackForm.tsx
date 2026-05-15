import React, { useState } from 'react';
import { useFeedbackSubmit } from '../hooks/useFeedback';
import '../styles/FeedbackForm.css';

interface FeedbackFormProps {
  onSuccess?: () => void;
}

export const FeedbackForm: React.FC<FeedbackFormProps> = ({ onSuccess }) => {
  const [content, setContent] = useState('');
  const [email, setEmail] = useState('');
  const { submit, submitting, error } = useFeedbackSubmit();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await submit({
        content: content.trim(),
        email: email.trim() || undefined,
      });

      setContent('');
      setEmail('');
      onSuccess?.();
    } catch (err) {
      // Error is handled by the hook
    }
  };

  return (
    <form className="feedback-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="content">Your Feedback *</label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your feedback here... (at least 10 characters)"
          required
          minLength={10}
          maxLength={5000}
          disabled={submitting}
          rows={5}
        />
        <span className="char-count">{content.length}/5000</span>
      </div>

      <div className="form-group">
        <label htmlFor="email">Email (optional)</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your.email@example.com"
          disabled={submitting}
        />
      </div>

      {error && <div className="error-message">{error}</div>}

      <button type="submit" className="submit-btn" disabled={submitting || content.length < 10}>
        {submitting ? 'Analyzing...' : 'Submit & Analyze'}
      </button>
    </form>
  );
};
