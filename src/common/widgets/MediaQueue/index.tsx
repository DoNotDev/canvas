/**
 * @fileoverview MediaQueue canvas widget
 * @description Household-surface widget rendering the up-next track list
 *   for a queue. Each row shows optional cover art (`Avatar`), title +
 *   artist (`Text`) and three action buttons: play-now, move-up,
 *   move-down, and remove. Self-registers with the canvas catalog at
 *   module import time so `widgets/index.ts` only has to add the
 *   `import './MediaQueue';` line.
 *
 *   The component never mutates the queue directly — every user
 *   interaction emits a catalog-validated action back to the agent via
 *   the `emit` prop supplied by `CanvasHost`. Reorder is expressed as
 *   `{ itemId, fromIndex, toIndex }`; v1 uses up/down buttons (no DnD).
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC } from 'react';

import { Avatar, Button, Card, Stack, Text } from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  MediaQueueActions,
  MediaQueuePayloadSchema,
  type MediaQueuePayload,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { initialsOf } from '../shared/text';

/**
 * MediaQueue — ordered up-next track list with per-row controls.
 *
 * Payload is validated by the catalog before the component mounts, so the
 * cast to `MediaQueuePayload` is safe. The queue is rendered as a
 * vertical `Stack` of `Card` rows (rather than `List`, whose item model
 * is text-oriented and does not fit the per-row action buttons required
 * here). An empty `items` array renders a muted "queue is empty" line.
 *
 * @example
 * ```tsx
 * <MediaQueue
 *   payload={{
 *     queueId: 'salon:main',
 *     items: [
 *       { itemId: 't1', title: 'Levitating', artist: 'Dua Lipa' },
 *       { itemId: 't2', title: 'Blinding Lights', artist: 'The Weeknd' },
 *     ],
 *   }}
 *   emit={(action, payload) => ws.send({ action, payload })}
 * />
 * ```
 *
 * @param {CanvasWidgetProps} props - Canvas host props (validated payload + emit).
 * @returns {JSX.Element} The rendered queue.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const MediaQueue: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const data = payload as MediaQueuePayload;
  const { t } = useTranslation(['canvas', 'dndev']);
  const total = data.items.length;

  if (total === 0) {
    return (
      <Card elevated>
        <Text variant="muted">{t('media.queueEmpty')}</Text>
      </Card>
    );
  }

  return (
    <Card elevated>
      <Stack direction="column" gap="tight">
        {data.items.map((item, index) => {
          const isFirst = index === 0;
          const isLast = index === total - 1;
          return (
            <Card key={item.itemId}>
              <Stack direction="row" gap="medium" align="center">
                <Avatar
                  src={item.coverUrl}
                  fallback={initialsOf([item.title, item.artist])}
                  alt={item.title}
                />
                <Stack direction="column" gap="none">
                  <Text as="h4" level="h4">
                    {item.title}
                  </Text>
                  <Text variant="muted">{item.artist}</Text>
                </Stack>
                <Stack direction="row" gap="tight" justify="end" align="center">
                  <Button
                    variant="primary"
                    icon="Play"
                    display="compact"
                    aria-label={t('media.playNowAria', { title: item.title })}
                    onClick={() => emit('play_now', { itemId: item.itemId })}
                  >
                    {t('media.playNow')}
                  </Button>
                  <Button
                    variant="ghost"
                    icon="ChevronUp"
                    display="compact"
                    disabled={isFirst}
                    aria-label={t('media.moveUpAria', { title: item.title })}
                    onClick={() =>
                      emit('reorder', {
                        itemId: item.itemId,
                        fromIndex: index,
                        toIndex: index - 1,
                      })
                    }
                  >
                    {t('media.moveUp')}
                  </Button>
                  <Button
                    variant="ghost"
                    icon="ChevronDown"
                    display="compact"
                    disabled={isLast}
                    aria-label={t('media.moveDownAria', { title: item.title })}
                    onClick={() =>
                      emit('reorder', {
                        itemId: item.itemId,
                        fromIndex: index,
                        toIndex: index + 1,
                      })
                    }
                  >
                    {t('media.moveDown')}
                  </Button>
                  <Button
                    variant="ghost"
                    icon="X"
                    display="compact"
                    aria-label={t('media.removeAria', { title: item.title })}
                    onClick={() => emit('remove', { itemId: item.itemId })}
                  >
                    {t('actions.remove')}
                  </Button>
                </Stack>
              </Stack>
            </Card>
          );
        })}
      </Stack>
    </Card>
  );
};

registerWidget({
  kind: 'MediaQueue',
  schema: MediaQueuePayloadSchema,
  actions: MediaQueueActions,
  surface: 'household',
  defaultLifetime: 'session',
  component: MediaQueue,
});
