/**
 * @fileoverview State of a control that follows the agent's payload
 *
 * @version 0.1.0
 * @since 0.5.3
 * @author AMBROISE PARK Consulting
 */

import { useState } from 'react';

/**
 * The state of a control the user moves and the agent can set: it starts at the payload's
 * value, follows the user, and takes the payload's value again when a new payload changes
 * it. The control stays mounted, so it keeps the focus and a drag in progress.
 *
 * @param value - The value the latest payload carries
 * @returns The value to show and its setter
 *
 * @example
 * ```tsx
 * const [power, setPower] = usePayloadState(device.power);
 * ```
 *
 * @version 0.1.0
 * @since 0.5.3
 */
export function usePayloadState<T>(value: T): [T, (next: T) => void] {
  const [state, setState] = useState({ payload: value, shown: value });

  const changed = !Object.is(state.payload, value);
  if (changed) setState({ payload: value, shown: value });

  return [
    changed ? value : state.shown,
    (shown) => setState({ payload: value, shown }),
  ];
}
