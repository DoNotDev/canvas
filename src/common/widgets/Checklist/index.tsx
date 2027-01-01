/**
 * @fileoverview Checklist canvas widget
 * @description Household-surface widget rendering a shared shopping list or
 *   family to-do list. Each row exposes a `Checkbox` to toggle completion,
 *   the item text (with optional note), and a remove button. A trailing
 *   add button lets the user append a new item.
 *
 *   The component never mutates the list directly — every interaction
 *   emits a catalog-validated action back to the agent via the `emit` prop
 *   supplied by `CanvasHost`.
 *
 *   Self-registers with the canvas catalog at module import time so the
 *   `widgets/index.ts` barrel only has to add `import './Checklist';`.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC } from 'react';

import { Button, Card, Stack, Text } from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  ChecklistActions,
  ChecklistPayloadSchema,
  type ChecklistPayload,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { PayloadCheckbox } from '../shared/controls';

/**
 * Checklist — titled, ordered list of toggleable items with per-row
 * remove buttons and a trailing add button.
 *
 * Payload is validated by the catalog before the component mounts, so the
 * cast to `ChecklistPayload` is safe. An empty `items` array renders a
 * muted "no items yet" line instead of collapsing to an empty card list.
 *
 * @example
 * ```tsx
 * <Checklist
 *   payload={{
 *     listId: 'shopping:weekly',
 *     title: 'Groceries',
 *     items: [
 *       { itemId: 'i1', text: 'Milk', done: false, note: '2 L' },
 *       { itemId: 'i2', text: 'Bread', done: true },
 *     ],
 *   }}
 *   emit={(action, payload) => ws.send({ action, payload })}
 * />
 * ```
 *
 * @param {CanvasWidgetProps} props - Canvas host props (validated payload + emit).
 * @returns {JSX.Element} The rendered checklist.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const Checklist: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const data = payload as ChecklistPayload;
  const { t } = useTranslation(['canvas', 'dndev']);

  return (
    <Stack direction="column" gap="medium">
      <Text as="h2" level="h2">
        {data.title}
      </Text>

      {data.items.length === 0 ? (
        <Text variant="muted">{t('checklist.noItems')}</Text>
      ) : (
        <Stack direction="column" gap="tight">
          {data.items.map((item) => (
            <Card key={item.itemId}>
              <Stack
                direction="row"
                gap="medium"
                align="center"
                justify="between"
              >
                <Stack direction="row" gap="medium" align="center">
                  <PayloadCheckbox
                    on={item.done}
                    variant="success"
                    aria-label={t('checklist.toggleAria', {
                      text: item.text,
                    })}
                    onSet={(done) =>
                      emit('toggle', {
                        listId: data.listId,
                        itemId: item.itemId,
                        done,
                      })
                    }
                  />
                  <Stack direction="column" gap="none">
                    <Text as="span" variant={item.done ? 'muted' : undefined}>
                      {item.text}
                    </Text>
                    {item.note ? (
                      <Text variant="muted" level="caption">
                        {item.note}
                      </Text>
                    ) : null}
                  </Stack>
                </Stack>

                <Button
                  variant="ghost"
                  icon="X"
                  display="compact"
                  aria-label={t('checklist.removeAria', {
                    text: item.text,
                  })}
                  onClick={() =>
                    emit('remove', {
                      listId: data.listId,
                      itemId: item.itemId,
                    })
                  }
                >
                  {t('actions.remove')}
                </Button>
              </Stack>
            </Card>
          ))}
        </Stack>
      )}

      <Button
        variant="secondary"
        icon="Plus"
        onClick={() =>
          emit('add', {
            listId: data.listId,
            text: t('checklist.addItem'),
          })
        }
      >
        {t('checklist.addItem')}
      </Button>
    </Stack>
  );
};

registerWidget({
  kind: 'Checklist',
  schema: ChecklistPayloadSchema,
  actions: ChecklistActions,
  surface: 'household',
  defaultLifetime: 'persistent',
  component: Checklist,
});
