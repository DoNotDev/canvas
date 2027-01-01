import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { PayloadSlider } from '../shared/controls';

beforeAll(() => {
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.hasPointerCapture = () => true;
});

afterEach(cleanup);

describe('PayloadSlider', () => {
  it('keeps the held thumb where it is when a payload arrives', () => {
    const onCommit = vi.fn();
    const slider = (level: number) => (
      <PayloadSlider
        level={level}
        onCommit={onCommit}
        max={100}
        aria-label="position"
      />
    );
    const { rerender } = render(slider(10));
    const thumb = screen.getByRole('slider');
    fireEvent.pointerDown(thumb, { pointerId: 1 });
    rerender(slider(40));
    expect(thumb.getAttribute('aria-valuenow')).toBe('10');
    fireEvent.pointerUp(thumb, { pointerId: 1 });
    expect(onCommit).not.toHaveBeenCalled();
    expect(thumb.getAttribute('aria-valuenow')).toBe('40');
  });
});
