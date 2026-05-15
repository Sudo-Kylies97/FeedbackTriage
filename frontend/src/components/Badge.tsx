import React from 'react';
import '../styles/Badge.css';

interface BadgeProps {
  type?: 'tag' | 'sentiment' | 'priority' | 'default';
  label: string;
  onClick?: () => void;
  className?: string;
}

/**
 * Reusable Badge component for displaying tags, sentiments, and priorities
 * Demonstrates scalable component design
 */
export const Badge: React.FC<BadgeProps> = ({
  type = 'default',
  label,
  onClick,
  className = '',
}) => {
  const baseClassName = `badge badge-${type}`;
  const clickClass = onClick ? 'clickable' : '';
  
  return (
    <span
      className={`${baseClassName} ${clickClass} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {label}
    </span>
  );
};
