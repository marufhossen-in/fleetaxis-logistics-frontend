import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Button, StatusPill } from '@/components/ui';

describe('Button', () => {
  it('renders its label as an accessible button', () => {
    render(<Button>Save profile</Button>);
    expect(screen.getByRole('button', { name: 'Save profile' })).toBeInTheDocument();
  });

  it('fires the onClick handler when clicked', async () => {
    const user = userEvent.setup();
    const handler = vi.fn();
    render(<Button onClick={handler}>Dispatch</Button>);
    await user.click(screen.getByRole('button'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('is disabled while loading and shows a spinner', () => {
    render(<Button loading>Saving</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button.querySelector('svg')).toBeInTheDocument();
  });

  it('is disabled when the disabled prop is set', () => {
    render(<Button disabled>Locked</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});

describe('StatusPill', () => {
  it('renders a vehicle status label', () => {
    render(<StatusPill status="active" />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('renders every vehicle status label', () => {
    const cases: Array<['active' | 'idle' | 'maintenance' | 'offline', string]> = [
      ['active', 'Active'],
      ['idle', 'Idle'],
      ['maintenance', 'Maintenance'],
      ['offline', 'Offline'],
    ];
    cases.forEach(([status, label]) => {
      const { unmount } = render(<StatusPill status={status} />);
      expect(screen.getByText(label)).toBeInTheDocument();
      unmount();
    });
  });

  it('renders a shipment status label', () => {
    render(<StatusPill kind="shipment" status="delivered" />);
    expect(screen.getByText('Delivered')).toBeInTheDocument();
  });

  it('renders a failed shipment with the correct copy', () => {
    render(<StatusPill kind="shipment" status="failed" />);
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });
});
