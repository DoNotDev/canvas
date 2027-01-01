import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import '../../common/widgets';
import { CanvasHost } from '../CanvasHost';

vi.mock('@donotdev/core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@donotdev/core')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

beforeEach(() => {
  vi.stubGlobal('_DNDEV_CONFIG_', { i18n: { timeZone: 'Europe/Paris' } });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderBlock(kind: string, payload: unknown) {
  const onEvent = vi.fn();
  render(
    <CanvasHost
      blocks={[{ id: 'b', kind, lifetime: 'ephemeral', payload }]}
      onEvent={onEvent}
    />
  );
  return onEvent;
}

describe('widget actions', () => {
  it('MediaQueue: a reorder names the item', () => {
    const onEvent = renderBlock('MediaQueue', {
      queueId: 'q',
      items: [
        { itemId: 'a', title: 'A', artist: 'x' },
        { itemId: 'c', title: 'C', artist: 'x' },
      ],
    });
    fireEvent.click(
      screen.getAllByRole('button', { name: 'media.moveDownAria' })[0]!
    );
    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: { itemId: 'a', fromIndex: 0, toIndex: 1 },
      })
    );
  });

  it('DaySchedule: the title opens the event and is not nested in a button', () => {
    const onEvent = renderBlock('DaySchedule', {
      dateISO: '2027-01-04',
      events: [
        {
          eventId: 'e',
          title: 'Dentist',
          startISO: '2027-01-04T09:00:00Z',
          kind: 'personal',
        },
      ],
    });
    const open = screen.getByRole('button', { name: 'Dentist' });
    expect(open.parentElement?.closest('button, [role="button"]')).toBeNull();
    fireEvent.click(open);
    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'open_event' })
    );
    const done = screen.getByRole('button', { name: 'daySchedule.doneAria' });
    expect(done.getAttribute('aria-pressed')).toBe('false');
  });

  it('Checklist: "Add item" sends the label', () => {
    const onEvent = renderBlock('Checklist', {
      listId: 'l',
      title: 'List',
      items: [],
    });
    fireEvent.click(screen.getByRole('button', { name: 'checklist.addItem' }));
    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: { listId: 'l', text: 'checklist.addItem' },
      })
    );
  });
});
