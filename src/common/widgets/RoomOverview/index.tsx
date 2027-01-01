/**
 * @fileoverview RoomOverview canvas widget
 * @description Renders every device in a room as a grid of toggleable cells.
 *   The agent emits this block to answer "what's on in the salon?" and the
 *   user can flip individual devices without leaving the canvas. Registers
 *   itself with the catalog at module load so the surface's widget barrel
 *   picks it up via a side-effect-only import.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import { Card, Grid, Text } from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  RoomOverviewActions,
  RoomOverviewPayloadSchema,
  type RoomOverviewPayload,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { PayloadSlider, PayloadSwitch } from '../shared/controls';

/**
 * RoomOverview — grid of device cells for a single room.
 *
 * Each cell is a `Card` holding the device label, a `Switch` bound to
 * `power` (emits `toggle_device` on change), and, when the device exposes
 * a 0..100 `level`, a `Slider` (emits `set_device_level` on change).
 *
 * The payload is the source of truth: the controls follow the user at once,
 * forward the intent through `emit`, and take the next payload's values.
 *
 * @component
 * @example
 * ```tsx
 * <RoomOverview
 *   payload={{
 *     roomId: 'salon',
 *     roomName: 'Salon',
 *     devices: [
 *       { deviceId: 'light-ceiling', label: 'Plafonnier', kind: 'light', power: true, level: 40 },
 *       { deviceId: 'plug-tv', label: 'TV', kind: 'plug', power: false },
 *     ],
 *   }}
 *   emit={(action, payload) => console.log(action, payload)}
 * />
 * ```
 *
 * @param {CanvasWidgetProps} props - Canvas host props (validated payload + emit).
 * @returns {JSX.Element} The rendered room overview grid.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const RoomOverview = (props: CanvasWidgetProps) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const p = props.payload as RoomOverviewPayload;
  const { emit } = props;
  const { t } = useTranslation(['canvas', 'dndev']);

  return (
    <Card title={<Text as="h3">{p.roomName}</Text>}>
      <Grid cols={[1, 2, 3, 4]} gap="medium">
        {p.devices.map((device) => {
          return (
            <Card key={device.deviceId} title={device.label} icon={device.icon}>
              <PayloadSwitch
                on={device.power}
                variant="success"
                aria-label={device.label}
                onSet={(power) =>
                  emit('toggle_device', { deviceId: device.deviceId, power })
                }
              />
              {device.level !== undefined && (
                <PayloadSlider
                  level={device.level}
                  min={0}
                  max={100}
                  step={1}
                  variant="primary"
                  showValue
                  aria-label={t('deviceLevel', { device: device.label })}
                  onCommit={(level) =>
                    emit('set_device_level', {
                      deviceId: device.deviceId,
                      level,
                    })
                  }
                />
              )}
            </Card>
          );
        })}
      </Grid>
    </Card>
  );
};

registerWidget({
  kind: 'RoomOverview',
  schema: RoomOverviewPayloadSchema,
  actions: RoomOverviewActions,
  surface: 'household',
  defaultLifetime: 'ephemeral',
  component: RoomOverview,
});
