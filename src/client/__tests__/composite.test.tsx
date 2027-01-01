import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import * as v from 'valibot';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { registerWidget, validateBlock } from '../../common/catalog';
import type { CanvasWidgetProps } from '../../common/types';
import { CanvasHost } from '../CanvasHost';

registerWidget({
  kind: 'TestLeaf',
  schema: v.object({ label: v.string() }),
  actions: { press: v.object({ times: v.number() }) },
  surface: 'household',
  component: ({ payload, emit }: CanvasWidgetProps) => (
    <button type="button" onClick={() => emit('press', { times: 1 })}>
      {(payload as { label: string }).label}
    </button>
  ),
});

const composite = (children: unknown[]) => ({
  id: 'block-1',
  kind: 'Composite',
  lifetime: 'ephemeral' as const,
  payload: { layout: 'row', children },
});
const leaf = { id: 'leaf', kind: 'TestLeaf', payload: { label: 'Go' } };

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Composite: a child action', () => {
  it("is validated against the child's kind and names the child", () => {
    const onEvent = vi.fn();
    render(<CanvasHost blocks={[composite([leaf])]} onEvent={onEvent} />);
    fireEvent.click(screen.getByText('Go'));
    expect(onEvent).toHaveBeenCalledWith({
      widgetId: 'block-1',
      childId: 'leaf',
      action: 'press',
      payload: { times: 1 },
    });
  });

  it('joins the ids of nested containers', () => {
    const onEvent = vi.fn();
    const inner = {
      id: 'inner',
      kind: 'Composite',
      payload: { layout: 'column', children: [leaf] },
    };
    render(<CanvasHost blocks={[composite([inner])]} onEvent={onEvent} />);
    fireEvent.click(screen.getByText('Go'));
    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({ childId: 'inner/leaf' })
    );
  });
});

describe('validateBlock: a nested block gets the checks of a top-level one', () => {
  const kid = { caller: { access: 'kid' as const } };
  const member = { caller: { access: 'member' as const } };
  const nestedTwice = composite([
    {
      id: 'inner',
      kind: 'Composite',
      payload: { layout: 'row', children: [leaf] },
    },
  ]);

  it('refuses a surface the caller cannot reach, at any depth', () => {
    for (const block of [composite([leaf]), nestedTwice]) {
      expect(validateBlock(block, member).ok).toBe(true);
      const refused = validateBlock(block, kid);
      expect(!refused.ok && refused.reason).toMatch(/^surface_forbidden: /);
    }
  });

  it('refuses an unknown kind or a bad payload', () => {
    expect(validateBlock(composite([{ ...leaf, kind: 'Nope' }])).ok).toBe(false);
    expect(validateBlock(composite([{ ...leaf, payload: {} }])).ok).toBe(false);
  });
});
