import { describe, it, expect, vitest } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Badge } from '../Badge';

describe('Badge Component', () => {
  it('renders with correct text and type', () => {
    render(<Badge type="tag" label="feature-request" />);

    expect(screen.getByText('feature-request')).toBeInTheDocument();
    expect(screen.getByText('feature-request')).toHaveClass('badge-tag');
  });

  it('renders different badge types with correct classes', () => {
    const { rerender } = render(<Badge type="sentiment" label="positive" />);
    expect(screen.getByText('positive')).toHaveClass('badge-sentiment');

    rerender(<Badge type="priority" label="critical" />);
    expect(screen.getByText('critical')).toHaveClass('badge-priority');

    rerender(<Badge type="default" label="default" />);
    expect(screen.getByText('default')).toHaveClass('badge-default');
  });

  it('calls onClick handler when clicked and is interactive', async () => {
    const onClick = vitest.fn();
    render(<Badge type="tag" label="test" onClick={onClick} />);

    const badge = screen.getByText('test');

    expect(badge).toHaveAttribute('role', 'button');
    expect(badge).toHaveAttribute('tabindex', '0');

    await userEvent.click(badge);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('triggers onClick on Enter key press', async () => {
    const onClick = vitest.fn();
    render(<Badge type="tag" label="test" onClick={onClick} />);

    const badge = screen.getByText('test');
    badge.focus();

    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalled();
  });

  it('triggers onClick on Space key press', async () => {
    const onClick = vitest.fn();
    render(<Badge type="tag" label="test" onClick={onClick} />);

    const badge = screen.getByText('test');
    badge.focus();

    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalled();
  });

  it('applies custom className prop', () => {
    render(<Badge type="tag" label="test" className="custom-class" />);

    const badge = screen.getByText('test');
    expect(badge).toHaveClass('custom-class');
  });

  it('does not render role and tabindex when onClick is not provided', () => {
    render(<Badge type="tag" label="test" />);

    const badge = screen.getByText('test');

    expect(badge).not.toHaveAttribute('role', 'button');
    expect(badge).not.toHaveAttribute('tabindex');
  });

  it('renders with sentiment variant styling', () => {
    render(<Badge type="sentiment" label="negative" className="negative" />);

    const badge = screen.getByText('negative');
    expect(badge).toHaveClass('badge-sentiment');
    expect(badge).toHaveClass('negative');
  });

  it('renders with priority styling', () => {
    render(<Badge type="priority" label="high" className="high" />);

    const badge = screen.getByText('high');
    expect(badge).toHaveClass('badge-priority');
    expect(badge).toHaveClass('high');
  });
});
