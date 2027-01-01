/**
 * @fileoverview The controls canvas widgets share
 * @description A switch, a checkbox and a slider that show the payload's value, follow the
 * user at once, and take the agent's value when the next payload changes it.
 *
 * @version 0.1.0
 * @since 0.5.3
 * @author AMBROISE PARK Consulting
 */

import { useState, type ReactElement } from 'react';

import {
  Checkbox,
  Slider,
  Switch,
  type CheckboxProps,
  type SliderProps,
  type SwitchProps,
} from '@donotdev/components';

import { usePayloadState } from './usePayloadState';

/** Props of {@link PayloadSwitch}. */
export interface PayloadSwitchProps extends Omit<
  SwitchProps,
  'checked' | 'defaultChecked' | 'onCheckedChange'
> {
  /** Whether the payload says the switch is on. */
  readonly on: boolean;
  /** Called with the state the user asks for. */
  readonly onSet: (next: boolean) => void;
}

/**
 * A `Switch` that follows the payload.
 *
 * @version 0.1.0
 * @since 0.5.3
 */
export function PayloadSwitch({
  on,
  onSet,
  ...props
}: PayloadSwitchProps): ReactElement {
  const [checked, setChecked] = usePayloadState(on);
  return (
    <Switch
      {...props}
      checked={checked}
      onCheckedChange={(next) => {
        setChecked(next);
        onSet(next);
      }}
    />
  );
}

/** Props of {@link PayloadCheckbox}. */
export interface PayloadCheckboxProps extends Omit<
  CheckboxProps,
  'checked' | 'defaultChecked' | 'onCheckedChange'
> {
  /** Whether the payload says the box is ticked. */
  readonly on: boolean;
  /** Called with the state the user asks for. */
  readonly onSet: (next: boolean) => void;
}

/**
 * A `Checkbox` that follows the payload.
 *
 * @version 0.1.0
 * @since 0.5.3
 */
export function PayloadCheckbox({
  on,
  onSet,
  ...props
}: PayloadCheckboxProps): ReactElement {
  const [checked, setChecked] = usePayloadState(on);
  return (
    <Checkbox
      {...props}
      checked={checked}
      onCheckedChange={(next) => {
        setChecked(next === true);
        onSet(next === true);
      }}
    />
  );
}

/** Props of {@link PayloadSlider}. */
export interface PayloadSliderProps extends Omit<
  SliderProps,
  'value' | 'defaultValue' | 'onValueChange' | 'onValueCommit'
> {
  /** The payload's value. */
  readonly level: number;
  /** Called once per move, when the user releases the thumb. */
  readonly onCommit: (next: number) => void;
}

/**
 * A single-thumb `Slider` that follows the payload. While the user holds the thumb, the
 * thumb is theirs: a payload arriving then neither moves it nor changes what is committed.
 *
 * @version 0.1.0
 * @since 0.5.3
 */
export function PayloadSlider({
  level,
  onCommit,
  onPointerDown,
  onPointerUp,
  onLostPointerCapture,
  ...props
}: PayloadSliderProps): ReactElement {
  const [shown, setShown] = usePayloadState(level);
  const [held, setHeld] = useState<number | null>(null);
  return (
    <Slider
      {...props}
      value={[held ?? shown]}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        setHeld(shown);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        setHeld(null);
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event);
        setHeld(null);
      }}
      onValueChange={([next]) => {
        if (next === undefined) return;
        setShown(next);
        setHeld((current) => (current === null ? null : next));
      }}
      onValueCommit={([next]) => {
        if (next === undefined) return;
        setShown(next);
        onCommit(next);
      }}
    />
  );
}
