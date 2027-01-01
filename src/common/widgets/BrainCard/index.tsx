/**
 * @fileoverview BrainCard canvas widget
 * @description Private-surface preview of a single 2nd-brain (personal
 *   knowledge) entry. Renders the entry's title, an optional creation
 *   date, a snippet, and the current tag list, and exposes Pin/Unpin
 *   and Archive affordances.
 *
 *   Uncontrolled: the widget never mutates the payload locally. Every
 *   interaction emits an action and the agent is the single source of
 *   truth — a fresh payload comes back on the next turn. Tag editing is
 *   deferred to the agent in v1 (no inline tag editor); the `edit_tags`
 *   action schema exists so an agent-driven editor can still round-trip
 *   through the canvas channel.
 *
 *   Registered on the `private` surface with an `ephemeral` default
 *   lifetime — a preview lives only until the turn resolves.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC } from 'react';

import {
  Button,
  ButtonGroup,
  Card,
  Stack,
  Tag,
  Text,
} from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  BrainCardActions,
  BrainCardPayloadSchema,
  type BrainCardPayload,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { formatPayloadDate } from '../shared/text';

/**
 * BrainCard canvas widget component.
 *
 * The `payload` prop is typed as `unknown` at the framework level; the
 * catalog has already validated it against
 * {@link BrainCardPayloadSchema} before this component renders, so the
 * local cast is sound.
 *
 * Visual contract:
 * - `Card` with the entry title and, when present, a muted `createdISO`
 *   subtitle.
 * - Body: the snippet rendered as a paragraph of `Text`, followed by a
 *   row of `Tag` components (one per tag) when tags are non-empty.
 * - Footer: `ButtonGroup` with Pin/Unpin (toggled by `pinned`, emits
 *   `pin` with the flipped boolean) and Archive (emits `archive`).
 *
 * Emits:
 * - `pin` with `{ entryId, pinned: !payload.pinned }` — user toggled
 *   pinned state.
 * - `archive` with `{ entryId }` — user archived the entry.
 * - `edit_tags` is declared in the action vocabulary but not wired to
 *   a UI control in v1; the agent drives tag edits.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const BrainCard: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const entry = payload as BrainCardPayload;
  const { t, language } = useTranslation(['canvas', 'dndev']);
  const subtitle = entry.createdISO
    ? formatPayloadDate(entry.createdISO, language, 'medium')
    : undefined;
  const isPinned = entry.pinned === true;
  const hasTags = entry.tags.length > 0;

  return (
    <Card
      elevated
      title={entry.title}
      subtitle={subtitle}
      icon={isPinned ? 'Pin' : 'Brain'}
    >
      <Text as="p">{entry.snippet}</Text>

      {hasTags ? (
        <Stack direction="row" gap="tight" wrap="wrap">
          {entry.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </Stack>
      ) : null}

      <ButtonGroup
        aria-label={t('actionsFor', { name: entry.title })}
        variant="outline"
      >
        <Button
          variant={isPinned ? 'outline' : 'primary'}
          icon={isPinned ? 'PinOff' : 'Pin'}
          onClick={() =>
            emit('pin', { entryId: entry.entryId, pinned: !isPinned })
          }
        >
          {t(isPinned ? 'actions.unpin' : 'actions.pin')}
        </Button>
        <Button
          variant="outline"
          icon="Archive"
          onClick={() => emit('archive', { entryId: entry.entryId })}
        >
          {t('actions.archive')}
        </Button>
      </ButtonGroup>
    </Card>
  );
};

registerWidget({
  kind: 'BrainCard',
  schema: BrainCardPayloadSchema,
  actions: BrainCardActions,
  surface: 'private',
  defaultLifetime: 'ephemeral',
  component: BrainCard,
});
