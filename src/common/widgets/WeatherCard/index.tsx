/**
 * @fileoverview WeatherCard canvas widget
 * @description Household-surface, read-only weather widget. Shows current
 *   conditions for a location (big temperature + condition icon) and two
 *   optional forecast strips: an hourly `Grid` and a daily `Grid`.
 *
 *   Registers itself with the canvas catalog at module load. No user
 *   actions — the widget never emits; the agent is the sole source of
 *   truth and pushes fresh payloads when the forecast changes.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC } from 'react';

import { Card, Grid, Text } from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  WeatherCardActions,
  WeatherCardPayloadSchema,
  type WeatherCardPayload,
  type WeatherSlot,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { formatPayloadDate } from '../shared/text';

/**
 * Map a closed-vocabulary `condition` to its lucide-react icon name.
 *
 * Literal object (not a function) so invalid conditions become TypeScript
 * errors instead of runtime undefineds.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
const CONDITION_ICONS: Record<WeatherSlot['condition'], string> = {
  sunny: 'Sun',
  cloudy: 'Cloud',
  rain: 'CloudRain',
  snow: 'CloudSnow',
  storm: 'CloudLightning',
  fog: 'CloudFog',
  'clear-night': 'Moon',
  'partly-cloudy': 'CloudSun',
};

/**
 * Convert a Celsius reading to the payload's requested display unit.
 *
 * Payload values are always stored in Celsius; this helper applies the
 * Fahrenheit conversion at render time when `unit === 'F'`. Rounds to the
 * nearest whole degree to keep the big temperature readable.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
function displayTemp(tempC: number, unit: 'C' | 'F' | undefined): number {
  if (unit === 'F') return Math.round((tempC * 9) / 5 + 32);
  return Math.round(tempC);
}

/** An hourly cell's label. Forecast times are read in UTC, as the agent wrote them. */
const HOUR_LABEL = {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
} as const;

/** A daily cell's label: the short weekday, in UTC like the hours. */
const DAY_LABEL = { weekday: 'short', timeZone: 'UTC' } as const;

/**
 * WeatherCard — current conditions + optional hourly & daily forecasts.
 *
 * Layout:
 * - Outer `Card` titled with the location and iconned by the current
 *   condition. Its content is the big current temperature and a muted
 *   subtitle naming the condition.
 * - If `hourly` is present, a `Grid` of small cards (time, temp, icon).
 * - If `daily` is present, a `Grid` of small cards (day, temp, icon).
 *
 * Payload is validated by the catalog before the component mounts, so the
 * cast to `WeatherCardPayload` is sound.
 *
 * @example
 * ```tsx
 * <WeatherCard
 *   payload={{
 *     location: 'Paris, FR',
 *     current: {
 *       timeISO: '2026-04-15T14:00:00Z',
 *       tempC: 18.4,
 *       condition: 'partly-cloudy',
 *     },
 *     unit: 'C',
 *   }}
 *   emit={() => {}}
 * />
 * ```
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const WeatherCard: FC<CanvasWidgetProps> = (props) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const payload = props.payload as WeatherCardPayload;
  const { location, current, hourly, daily, unit } = payload;
  const { t, language } = useTranslation(['canvas', 'dndev']);

  const unitSuffix = unit === 'F' ? 'F' : 'C';
  const currentTemp = `${displayTemp(current.tempC, unit)}\u00B0${unitSuffix}`;
  const currentIcon = CONDITION_ICONS[current.condition];

  return (
    <Card
      elevated
      icon={currentIcon}
      title={location}
      subtitle={t(`weather.${current.condition}`)}
    >
      <Text level="h1" as="p">
        {currentTemp}
      </Text>

      {hourly && hourly.length > 0 ? (
        <Grid cols={[2, 4, 6, 8]} gap="tight">
          {hourly.map((slot) => (
            <Card
              key={`h-${slot.timeISO}`}
              icon={CONDITION_ICONS[slot.condition]}
              title={formatPayloadDate(slot.timeISO, language, HOUR_LABEL)}
              subtitle={`${displayTemp(slot.tempC, unit)}\u00B0${unitSuffix}`}
            />
          ))}
        </Grid>
      ) : null}

      {daily && daily.length > 0 ? (
        <Grid cols={[2, 3, 5, 7]} gap="tight">
          {daily.map((slot) => (
            <Card
              key={`d-${slot.timeISO}`}
              icon={CONDITION_ICONS[slot.condition]}
              title={formatPayloadDate(slot.timeISO, language, DAY_LABEL)}
              subtitle={`${displayTemp(slot.tempC, unit)}\u00B0${unitSuffix}`}
            />
          ))}
        </Grid>
      ) : null}
    </Card>
  );
};

registerWidget({
  kind: 'WeatherCard',
  schema: WeatherCardPayloadSchema,
  actions: WeatherCardActions,
  surface: 'household',
  defaultLifetime: 'ephemeral',
  component: WeatherCard,
});
