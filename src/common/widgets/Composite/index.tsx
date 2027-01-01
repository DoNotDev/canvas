/**
 * @fileoverview Composite canvas widget
 * @description Meta-surface container that nests 2-3 existing catalog
 *   widgets side by side or stacked. Lets the agent render, for instance,
 *   a `DaySchedule` next to a `WeatherCard` in a single reply without
 *   inventing a bespoke combined widget.
 *
 *   Child widgets are resolved at render time via the catalog's
 *   `getWidget(kind)`. Because every widget self-registers on import and
 *   the `widgets/index.ts` barrel has already evaluated those side effects
 *   before any `CanvasHost` render, lookup is synchronous and deterministic
 *   — no ordering concerns.
 *
 *   Layout:
 *   - `row` / `column` → `Stack direction=...`.
 *   - `grid` → `Grid cols={cols ?? children.length}`.
 *
 *   Event fan-out: Composite does NOT emit its own actions (its
 *   `actions` vocabulary is empty). When a child emits, the Composite
 *   passes the child's `id` and `kind` to the host, which validates the
 *   action against that kind and sets `childId` on the event.
 *
 *   Self-registers with the canvas catalog at module import time so the
 *   `widgets/index.ts` barrel only has to add `import './Composite';`.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import { Fragment, type FC, type ReactNode } from 'react';

import { Grid, Stack } from '@donotdev/components';

import {
  CompositeActions,
  CompositePayloadSchema,
  type CompositeChild,
  type CompositePayload,
} from './schema';
import { registerWidget, validateBlock } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';

/**
 * Render a single child slot through `validateBlock`, the check a top-level block gets:
 * an unknown kind or a refused payload renders nothing and logs. Its events carry the
 * slot's `id` and `kind`, so the host validates them against that kind.
 *
 * @version 0.1.0
 * @since 0.0.1
 */
function renderChild(
  child: CompositeChild,
  emit: CanvasWidgetProps['emit']
): ReactNode {
  const result = validateBlock(child);
  if (!result.ok) {
    console.warn(
      `[canvas] Composite: child "${child.id}" skipped: ${result.reason}`
    );
    return null;
  }

  const childEmit: CanvasWidgetProps['emit'] = (action, payload, nested) => {
    emit(
      action,
      payload,
      nested
        ? { id: `${child.id}/${nested.id}`, kind: nested.kind }
        : { id: child.id, kind: child.kind }
    );
  };

  const Component = result.widget.component;
  return <Component payload={result.value.payload} emit={childEmit} />;
}

/**
 * Composite — 1-3 catalog widgets rendered side by side or stacked.
 *
 * The Composite envelope is validated by the catalog before the component
 * mounts, so the cast to `CompositePayload` is sound. `validateBlock` also
 * checks every child; `renderChild` runs it again for a caller that mounts
 * the component directly.
 *
 * @example
 * ```tsx
 * <Composite
 *   payload={{
 *     layout: 'row',
 *     children: [
 *       { id: 'schedule', kind: 'DaySchedule', payload: { dateISO: '2026-04-15', events: [] } },
 *       { id: 'weather', kind: 'WeatherCard', payload: { city: 'Paris', tempC: 12 } },
 *     ],
 *   }}
 *   emit={(action, payload) => ws.send({ action, payload })}
 * />
 * ```
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const Composite: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const data = payload as CompositePayload;
  const { layout, children, cols } = data;

  const rendered = children.map((child) => (
    <Fragment key={child.id}>{renderChild(child, emit)}</Fragment>
  ));

  if (layout === 'grid') {
    return <Grid cols={cols ?? children.length}>{rendered}</Grid>;
  }

  return (
    <Stack direction={layout} gap="medium">
      {rendered}
    </Stack>
  );
};

registerWidget({
  kind: 'Composite',
  schema: CompositePayloadSchema,
  actions: CompositeActions,
  surface: 'meta',
  defaultLifetime: 'ephemeral',
  component: Composite,
  // why: validateBlock calls this with the output of CompositePayloadSchema
  nestedBlocks: (payload) => (payload as CompositePayload).children,
});
