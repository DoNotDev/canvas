/**
 * @fileoverview EventDraft canvas widget
 * @description Household-surface human-in-the-loop calendar widget. The
 *   agent proposes an event (title, start, end, optional location /
 *   attendees / description) and the user confirms, cancels, or requests
 *   an edit flow before the event is actually committed to the calendar.
 *
 *   Uncontrolled: this widget never mutates the draft locally. Every
 *   interaction emits an action and the agent is the source of truth —
 *   on `edit`, the agent re-renders the block (v1 carries an empty
 *   `changes` patch; a future iteration can wire an inline editor).
 *
 *   Registered on the `household` surface with an `ephemeral` default
 *   lifetime — a draft lives only until the turn resolves.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC, ReactNode } from 'react';

import {
  Button,
  ButtonGroup,
  Card,
  DescriptionList,
  Text,
  type DescriptionItem,
} from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  EventDraftActions,
  EventDraftPayloadSchema,
  type EventDraftPayload,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { formatPayloadDate } from '../shared/text';

/** The translation function of `useTranslation`. */
type TFunction = ReturnType<typeof useTranslation>['t'];

/** Lucide icon shown on the Card header. */
const DRAFT_ICON = 'CalendarPlus';

/**
 * Build the DescriptionList rows for a draft, skipping fields that are
 * absent or empty. Keeps the widget dense — no "—" placeholders for
 * missing optional fields.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
function buildItems(
  payload: EventDraftPayload,
  t: TFunction,
  language: string
): DescriptionItem[] {
  const items: DescriptionItem[] = [
    {
      label: t('eventDraft.start'),
      value: formatPayloadDate(payload.startISO, language, 'datetime'),
    },
    {
      label: t('eventDraft.end'),
      value: formatPayloadDate(payload.endISO, language, 'datetime'),
    },
  ];
  if (payload.location) {
    items.push({ label: t('eventDraft.location'), value: payload.location });
  }
  if (payload.attendees && payload.attendees.length > 0) {
    items.push({
      label: t('eventDraft.attendees'),
      value: payload.attendees.join(', '),
    });
  }
  if (payload.description) {
    items.push({
      label: t('eventDraft.description'),
      value: payload.description satisfies ReactNode,
    });
  }
  return items;
}

/**
 * EventDraft canvas widget component.
 *
 * The `payload` prop is typed as `unknown` at the framework level; the
 * catalog has already validated it against
 * {@link EventDraftPayloadSchema} before this component renders, so the
 * local cast is sound.
 *
 * Visual contract:
 * - `Card` with a `CalendarPlus` icon, the draft's title, and an
 *   optional subtitle hinting the target calendar.
 * - `DescriptionList` of start / end / location / attendees /
 *   description (empty fields skipped).
 * - `ButtonGroup` with Confirm (primary), Edit (outline), Cancel
 *   (outline). Edit emits an empty `changes` patch in v1 — the agent
 *   drives the editable flow.
 *
 * Emits:
 * - `confirm` with `{ draftId }` — user accepts the draft as-is.
 * - `cancel` with `{ draftId }` — user rejects the draft.
 * - `edit` with `{ draftId, changes: {} }` — user asks for an edit
 *   flow; agent responds with a new turn.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const EventDraft: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const draft = payload as EventDraftPayload;
  const { t, language } = useTranslation(['canvas', 'dndev']);
  const items = buildItems(draft, t, language);
  const subtitle = draft.calendarId
    ? t('eventDraft.proposedIn', { calendar: draft.calendarId })
    : t('eventDraft.proposed');

  return (
    <Card elevated icon={DRAFT_ICON} title={draft.title} subtitle={subtitle}>
      <DescriptionList items={items} orientation="horizontal" />
      <ButtonGroup
        aria-label={t('actionsFor', { name: draft.title })}
        variant="outline"
      >
        <Button
          variant="primary"
          icon="Check"
          onClick={() => emit('confirm', { draftId: draft.draftId })}
        >
          {t('actions.confirm')}
        </Button>
        <Button
          variant="outline"
          icon="Pencil"
          onClick={() => emit('edit', { draftId: draft.draftId, changes: {} })}
        >
          {t('actions.edit')}
        </Button>
        <Button
          variant="outline"
          icon="X"
          onClick={() => emit('cancel', { draftId: draft.draftId })}
        >
          {t('actions.cancel')}
        </Button>
      </ButtonGroup>
      <Text as="p" level="small" variant="muted">
        {t('eventDraft.note')}
      </Text>
    </Card>
  );
};

registerWidget({
  kind: 'EventDraft',
  schema: EventDraftPayloadSchema,
  actions: EventDraftActions,
  surface: 'household',
  defaultLifetime: 'ephemeral',
  component: EventDraft,
});
