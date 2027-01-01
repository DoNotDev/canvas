/**
 * @fileoverview DaySchedule canvas widget
 * @description Household-surface widget rendering today's events as a
 *   time-anchored stack — a date heading followed by a vertical stack of
 *   event cards. Each card shows the time range, title (the button that opens the event), optional location,
 *   a `Badge` for the event kind, and a "done" toggle affordance.
 *
 *   The component never calls the calendar backend directly — title clicks
 *   emit `open_event` and the done-toggle emits `mark_done`, both routed
 *   through the catalog-validated `emit` prop supplied by `CanvasHost`.
 *
 *   Self-registers with the canvas catalog at module import time so the
 *   `widgets/index.ts` barrel only has to add `import './DaySchedule';`.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC } from 'react';

import { Badge, Button, Card, Stack, Text } from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  DayScheduleActions,
  DaySchedulePayloadSchema,
  type DaySchedulePayload,
  type ScheduleEvent,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { formatPayloadDate } from '../shared/text';

/** The title is the control that opens the event: it keeps the title's colour. */
const titleButtonStyle = { color: 'inherit' } as const;

/**
 * Map an event `kind` to a `Badge` variant.
 *
 * Kept deliberately narrow: no user-facing copy here, just visual mapping.
 */
function badgeVariantFor(
  kind: ScheduleEvent['kind']
): 'primary' | 'secondary' | 'accent' | 'warning' | 'muted' {
  switch (kind) {
    case 'meeting':
      return 'primary';
    case 'personal':
      return 'secondary';
    case 'kid':
      return 'accent';
    case 'errand':
      return 'warning';
    case 'other':
      return 'muted';
  }
}

/**
 * Build the time-range label — `"09:00 – 09:15"` with an en-dash, or just
 * the start time when no `endISO` is supplied.
 */
function timeRangeLabel(event: ScheduleEvent, language: string): string {
  const start = formatPayloadDate(event.startISO, language, 'time-only');
  if (!event.endISO) return start;
  return `${start} \u2013 ${formatPayloadDate(event.endISO, language, 'time-only')}`;
}

/**
 * DaySchedule — the date heading + a vertical stack of event cards.
 *
 * Payload is validated by the catalog before the component mounts, so the
 * cast to `DaySchedulePayload` is safe. The empty-events case renders a
 * muted "no events" line instead of collapsing to an empty card list.
 *
 * @example
 * ```tsx
 * <DaySchedule
 *   payload={{
 *     dateISO: '2026-04-15',
 *     events: [
 *       {
 *         eventId: 'evt-1',
 *         title: 'Stand-up',
 *         startISO: '2026-04-15T09:00:00.000Z',
 *         endISO: '2026-04-15T09:15:00.000Z',
 *         kind: 'meeting',
 *       },
 *     ],
 *   }}
 *   emit={(action, payload) => ws.send({ action, payload })}
 * />
 * ```
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const DaySchedule: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const data = payload as DaySchedulePayload;
  const { t, language } = useTranslation(['canvas', 'dndev']);

  return (
    <Stack direction="column" gap="medium">
      <Text as="h2" level="h2">
        {formatPayloadDate(data.dateISO, language, 'full')}
      </Text>

      {data.events.length === 0 ? (
        <Text variant="muted">{t('daySchedule.noEvents')}</Text>
      ) : (
        <Stack direction="column" gap="tight">
          {data.events.map((event) => {
            const handleOpen = (): void => {
              emit('open_event', { eventId: event.eventId });
            };

            const handleToggleDone = (): void => {
              emit('mark_done', {
                eventId: event.eventId,
                done: !event.done,
              });
            };

            return (
              <Card key={event.eventId}>
                <Stack
                  direction="row"
                  gap="medium"
                  align="center"
                  justify="between"
                >
                  <Stack direction="column" gap="tight">
                    <Stack direction="row" gap="tight" align="center">
                      <Text as="span" variant="muted" level="caption">
                        {timeRangeLabel(event, language)}
                      </Text>
                      <Badge as="span" variant={badgeVariantFor(event.kind)}>
                        {t(`daySchedule.kinds.${event.kind}`)}
                      </Badge>
                    </Stack>

                    <Text as="h3" level="h3">
                      <Button
                        variant="link"
                        display="full"
                        wrap
                        style={titleButtonStyle}
                        onClick={handleOpen}
                      >
                        {event.title}
                      </Button>
                    </Text>

                    {event.location ? (
                      <Text variant="muted" level="caption">
                        {event.location}
                      </Text>
                    ) : null}
                  </Stack>

                  <Button
                    variant={event.done ? 'primary' : 'ghost'}
                    icon={event.done ? 'CheckCircle2' : 'Circle'}
                    onClick={handleToggleDone}
                    aria-label={t('daySchedule.doneAria', {
                      title: event.title,
                    })}
                    aria-pressed={event.done ?? false}
                  >
                    {t(event.done ? 'actions.done' : 'daySchedule.markDone')}
                  </Button>
                </Stack>
              </Card>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
};

registerWidget({
  kind: 'DaySchedule',
  schema: DaySchedulePayloadSchema,
  actions: DayScheduleActions,
  surface: 'household',
  defaultLifetime: 'persistent',
  component: DaySchedule,
});
