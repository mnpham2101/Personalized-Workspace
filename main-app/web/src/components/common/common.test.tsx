import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Hotspot } from './Hotspot';
import { SceneCrop } from './SceneCrop';
import { ToolView } from './ToolView';

describe('Hotspot', () => {
  it('is a labelled button that calls onSelect', async () => {
    const onSelect = vi.fn();
    render(<Hotspot rect={{ x: 1, y: 2, width: 3, height: 4 }} label="Calendar" description="Open the calendar" onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open the calendar' }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('does nothing when disabled', async () => {
    const onSelect = vi.fn();
    render(<Hotspot rect={{ x: 0, y: 0, width: 1, height: 1 }} label="X" description="Open X" disabled onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open X' }));
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe('ToolView', () => {
  it('renders a labelled modal dialog, focuses close and calls onClose', async () => {
    const onClose = vi.fn();
    render(
      <ToolView title="Calendar" onClose={onClose}>
        <p>content</p>
      </ToolView>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Calendar' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const close = screen.getByRole('button', { name: 'Back to desk' });
    expect(close).toHaveFocus();
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('SceneCrop', () => {
  it('positions the background on the requested region', () => {
    render(<SceneCrop rect={{ x: 0, y: 0, width: 768, height: 512 }} />);
    const el = screen.getByTestId('scene-crop');
    expect(el.style.backgroundSize).toBe('200% 200%');
    expect(el.style.backgroundPosition).toBe('0% 0%');
  });
});
