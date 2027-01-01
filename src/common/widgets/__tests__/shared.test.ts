import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { formatPayloadDate, initialsOf } from '../shared/text';
import { usePayloadState } from '../shared/usePayloadState';

describe('usePayloadState', () => {
  it('follows the user, then the next payload that changes the value', () => {
    const { result, rerender } = renderHook(
      ({ value }) => usePayloadState(value),
      { initialProps: { value: 10 } }
    );
    act(() => result.current[1](40));
    expect(result.current[0]).toBe(40);

    rerender({ value: 10 });
    expect(result.current[0]).toBe(40);

    rerender({ value: 25 });
    expect(result.current[0]).toBe(25);
  });
});

describe('payload texts', () => {
  it('shows a date it cannot read as the agent wrote it', () => {
    expect(formatPayloadDate('tomorrow', 'en', 'time-only')).toBe('tomorrow');
  });

  it('takes the initials of the first two words', () => {
    expect(initialsOf('so  Hee Park'.split(' '))).toBe('SH');
    expect(initialsOf(['', 'artist'])).toBe('A');
    expect(initialsOf([''])).toBe('?');
  });
});
