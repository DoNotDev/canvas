/**
 * @fileoverview ConflictResolver canvas widget
 * @description Renders a calendar conflict — two or more events overlapping
 *   on the same slot — as a vertical stack of event cards. Each card shows
 *   the event's title, time range, optional location and importance hint,
 *   plus two actions: "Keep this" (emits `pick`) and "Reschedule +1h"
 *   (emits `reschedule` with `newStartISO` set to the event's current
 *   `endISO`, i.e. shifted by the event's own duration).
 *
 *   Registered on the `household` surface with an `ephemeral` default
 *   lifetime — conflict resolvers appear in response to a turn and vanish
 *   with it unless the agent opts into a longer lifetime.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC } from 'react';

import { Button, ButtonGroup, Card, Stack, Text } from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  ConflictResolverActions,
  ConflictResolverPayloadSchema,
  type ConflictResolverPayload,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { formatPayloadDate } from '../shared/text';

/**
 * Map an event's optional `importance` hint to a `Text` theme variant for
 * the small inline badge rendered on each card.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
const IMPORTANCE_VARIANT = {
  low: 'muted',
  normal: 'primary',
  high: 'destructive',
} as const;

/**
 * Format an ISO-8601 range as a compact `start – end` text. A bound that is
 * not a date shows as the agent wrote it.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
function formatRange(
  startISO: string,
  endISO: string,
  language: string
): string {
  const start = formatPayloadDate(startISO, language, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${start} \u2013 ${formatPayloadDate(endISO, language, 'time-only')}`;
}

/**
 * ConflictResolver canvas widget component.
 *
 * The `payload` prop is typed as `unknown` at the framework level; the
 * catalog has already validated it against `ConflictResolverPayloadSchema`
 * before this component renders, so the local cast is sound.
 *
 * Visual contract:
 * - Optional `message` renders as a paragraph above the event cards.
 * - Each event renders as a `Card` (title, subtitle = time range) with
 *   body holding location (if set) and an importance badge (if set), and
 *   a `ButtonGroup` of two actions: keep the event, or move it to the
 *   time it now ends. The move emits `newStartISO = event.endISO`,
 *   shifting the event by its own duration.
 *
 * @component
 * @example
 * ```tsx
 * <ConflictResolver
 *   payload={{
 *     conflictId: 'conflict-tue-1400',
 *     message: 'You have two things on Tuesday at 14:00 — pick one.',
 *     events: [
 *       {
 *         eventId: 'evt-dentist',
 *         title: 'Dentist appointment',
 *         startISO: '2026-04-21T14:00:00+02:00',
 *         endISO: '2026-04-21T15:00:00+02:00',
 *         importance: 'high',
 *       },
 *       {
 *         eventId: 'evt-standup',
 *         title: 'Team standup',
 *         startISO: '2026-04-21T14:00:00+02:00',
 *         endISO: '2026-04-21T14:30:00+02:00',
 *       },
 *     ],
 *   }}
 *   emit={(action, payload) => console.log(action, payload)}
 * />
 * ```
 *
 * @param {CanvasWidgetProps} props - Canvas host props (validated payload + emit).
 * @returns {JSX.Element} The rendered conflict resolver.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const ConflictResolver: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const { conflictId, message, events } = payload as ConflictResolverPayload;
  const { t, language } = useTranslation(['canvas', 'dndev']);

  return (
    <Stack gap="medium">
      {message ? <Text as="p">{message}</Text> : null}
      <Stack gap="medium">
        {events.map((event) => (
          <Card
            key={event.eventId}
            title={event.title}
            subtitle={formatRange(event.startISO, event.endISO, language)}
          >
            <Stack gap="tight">
              {event.location ? (
                <Text variant="muted">{event.location}</Text>
              ) : null}
              {event.importance ? (
                <Text as="span" variant={IMPORTANCE_VARIANT[event.importance]}>
                  {t(`conflict.importance.${event.importance}`)}
                </Text>
              ) : null}
              <ButtonGroup
                aria-label={t('conflict.resolve', { title: event.title })}
                variant="outline"
              >
                <Button
                  variant="primary"
                  onClick={() =>
                    emit('pick', { conflictId, eventId: event.eventId })
                  }
                >
                  {t('conflict.keep')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    emit('reschedule', {
                      conflictId,
                      eventId: event.eventId,
                      newStartISO: event.endISO,
                    })
                  }
                >
                  {t('conflict.moveTo', {
                    time: formatPayloadDate(
                      event.endISO,
                      language,
                      'time-only'
                    ),
                  })}
                </Button>
              </ButtonGroup>
            </Stack>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
};

registerWidget({
  kind: 'ConflictResolver',
  schema: ConflictResolverPayloadSchema,
  actions: ConflictResolverActions,
  surface: 'household',
  defaultLifetime: 'ephemeral',
  component: ConflictResolver,
});
