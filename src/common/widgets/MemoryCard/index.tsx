/**
 * @fileoverview MemoryCard canvas widget
 * @description Household-surface human-in-the-loop memory widget. The
 *   agent proposes a fact it would like to persist to the 2nd-brain /
 *   preferences store ("Flora is allergic to penicillin") and the user
 *   confirms or rejects before anything is written.
 *
 *   Uncontrolled: this widget never mutates the proposal locally. Every
 *   interaction emits an action and the agent is the source of truth. A
 *   `reject` in v1 emits no `reason` — the agent can follow up in a
 *   subsequent turn to gather one if needed.
 *
 *   Registered on the `household` surface with an `ephemeral` default
 *   lifetime — a proposal lives only until the turn resolves.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC } from 'react';

import { Alert, Button, ButtonGroup, Text } from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  MemoryCardActions,
  MemoryCardPayloadSchema,
  type MemoryCardPayload,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';

/**
 * MemoryCard canvas widget component.
 *
 * The `payload` prop is typed as `unknown` at the framework level; the
 * catalog has already validated it against
 * {@link MemoryCardPayloadSchema} before this component renders, so the
 * local cast is sound.
 *
 * Visual contract:
 * - `Alert` with the `info` variant, title "Remember this?" and a body
 *   containing the subject, the statement, a scope label, and — when
 *   present — tags and source provenance.
 * - `ButtonGroup` with Confirm (primary, emits `confirm`) and Reject
 *   (outline, emits `reject` with no reason).
 *
 * Emits:
 * - `confirm` with `{ memoryId }` — user accepts the memory.
 * - `reject` with `{ memoryId }` — user rejects the memory (no reason
 *   in v1).
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const MemoryCard: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const memory = payload as MemoryCardPayload;
  const { t } = useTranslation(['canvas', 'dndev']);
  const details = [
    t('memory.scope', { scope: t(`memory.scopes.${memory.scope}`) }),
    ...(memory.tags?.length
      ? [t('memory.tags', { tags: memory.tags.join(', ') })]
      : []),
  ].join(' \u00B7 ');

  const description = (
    <>
      <Text as="p">
        <Text as="span" variant="primary">
          {memory.subject}
        </Text>
        {' \u2014 '}
        {memory.statement}
      </Text>
      <Text as="p" level="small" variant="muted">
        {details}
      </Text>
      {memory.source ? (
        <Text as="p" level="small" variant="muted">
          {memory.source}
        </Text>
      ) : null}
      <ButtonGroup
        aria-label={t('actionsFor', { name: memory.subject })}
        variant="outline"
      >
        <Button
          variant="primary"
          icon="Check"
          onClick={() => emit('confirm', { memoryId: memory.memoryId })}
        >
          {t('actions.confirm')}
        </Button>
        <Button
          variant="outline"
          icon="X"
          onClick={() => emit('reject', { memoryId: memory.memoryId })}
        >
          {t('actions.reject')}
        </Button>
      </ButtonGroup>
    </>
  );

  return (
    <Alert
      variant="info"
      title={t('memory.question')}
      description={description}
    />
  );
};

registerWidget({
  kind: 'MemoryCard',
  schema: MemoryCardPayloadSchema,
  actions: MemoryCardActions,
  surface: 'household',
  defaultLifetime: 'ephemeral',
  component: MemoryCard,
});
