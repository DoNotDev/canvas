/**
 * @fileoverview CanvasHost React component
 * @description Renders a stream of validated canvas blocks and relays user
 *   interactions back to the agent as events. Sits anywhere in the PWA
 *   (chat response lane, dashboard strip).
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import { Suspense, type ReactElement } from 'react';

import { validateBlock, validateEvent } from '../../common/catalog';
import type { CanvasBlock, CanvasEvent } from '../../common/schemas';
import type { CanvasWidgetProps } from '../../common/types';

import '../../common/widgets';

/**
 * Props for `CanvasHost`.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export interface CanvasHostProps {
  /** Blocks emitted by the agent for the current turn (plus any pinned). */
  readonly blocks: readonly CanvasBlock[];
  /**
   * Called when a widget emits an interaction that has been parsed by
   * `validateEvent` against the widget's action vocabulary. Events that
   * reference an unknown action or fail the action's payload schema are
   * dropped (spec: "User actions flow through the same policy layer as
   * voice and text") and never reach this callback.
   */
  readonly onEvent: (event: CanvasEvent) => void;
}

/**
 * Mount point for agent-rendered canvas widgets.
 *
 * For every block:
 * - Validates envelope + payload against the catalog. Invalid blocks are
 *   dropped with a `console.warn` — the spec mandates "drop, log to admin
 *   audit" on kind/schema failures and never rendering untrusted content.
 * - Renders the registered widget component with a bound `emit` callback, in its own
 *   `Suspense`: the widgets' texts (the `canvas` namespace) load with the first block, and
 *   the page around it stays.
 *
 * The outer host element is a plain `<div>` — framework-package code is
 * exempt from the apps-convention "no native HTML" rule, and introducing a
 * `Stack` dependency on `@donotdev/components` at the top level would force
 * every consumer to pay for the styled layer even when embedding in their
 * own shell.
 *
 * @example
 * ```tsx
 * <CanvasHost
 *   blocks={turn.canvasBlocks}
 *   onEvent={(e) => agent.emit(e)}
 * />
 * ```
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export function CanvasHost({ blocks, onEvent }: CanvasHostProps): ReactElement {
  return (
    <div className="donotdev-canvas-host" data-donotdev-canvas-host="">
      {blocks.map((block) => renderBlock(block, onEvent))}
    </div>
  );
}

function renderBlock(
  block: CanvasBlock,
  onEvent: (event: CanvasEvent) => void
): ReactElement | null {
  const result = validateBlock(block);
  if (!result.ok) {
    console.warn(`[canvas] dropped block "${block.id}": ${result.reason}`);
    return null;
  }
  const { value, widget } = result;
  const Widget = widget.component;
  const emit: CanvasWidgetProps['emit'] = (action, payload, child) => {
    const kind = child?.kind ?? widget.kind;
    const eventResult = validateEvent(
      {
        widgetId: value.id,
        ...(child && { childId: child.id }),
        action,
        payload,
      },
      kind
    );
    if (!eventResult.ok) {
      console.warn(
        `[canvas] dropped event from "${value.id}" (${kind}.${action}): ${eventResult.reason}`
      );
      return;
    }
    onEvent(eventResult.value);
  };
  return (
    <Suspense key={value.id} fallback={null}>
      <Widget payload={value.payload} emit={emit} />
    </Suspense>
  );
}
