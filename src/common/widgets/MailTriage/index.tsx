/**
 * @fileoverview MailTriage canvas widget
 * @description Private-surface widget rendering an inbox-like table of
 *   email rows with per-row actions (archive, reply, flag, open). The
 *   Sender column pairs an `Avatar` with the sender name; the Subject
 *   column stacks the subject above a muted snippet and any flag badges;
 *   the Received column shows a locale-formatted time; the Actions column
 *   hosts four `ActionButton`s.
 *
 *   The component never mutates the mailbox directly — every user
 *   interaction emits a catalog-validated action back to the agent via
 *   the `emit` prop supplied by `CanvasHost`. `ActionButton` is used
 *   (rather than raw `Button`) so each click shows a brief busy state
 *   while the event is dispatched — important for touch surfaces where
 *   double-taps would otherwise double-emit archive/reply.
 *
 *   Self-registers with the canvas catalog at module import time so the
 *   `widgets/index.ts` barrel only has to add `import './MailTriage';`.
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC, ReactElement } from 'react';

import {
  ActionButton,
  Avatar,
  Badge,
  DataTable,
  Stack,
  Text,
  type BadgeVariant,
  type TableColumn,
} from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  MailTriageActions,
  MailTriagePayloadSchema,
  type MailTriagePayload,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { formatPayloadDate, initialsOf } from '../shared/text';

/** A flag value carried by `MailRow.flags`. */
type MailFlag = 'important' | 'starred' | 'attachment' | 'calendar';

/** A single row as consumed by the renderer (inferred off the payload). */
type MailRow = MailTriagePayload['rows'][number];

/**
 * Map a mail flag to a `Badge` variant. Kept deliberately narrow so the
 * badge palette lines up with the rest of the catalog (meeting = primary,
 * warning for high-signal flags, muted for agent-observed metadata).
 */
function badgeVariantFor(flag: MailFlag): BadgeVariant {
  switch (flag) {
    case 'important':
      return 'warning';
    case 'starred':
      return 'accent';
    case 'attachment':
      return 'muted';
    case 'calendar':
      return 'primary';
  }
}

/**
 * Render the Sender cell: avatar + (optionally-bold) sender name. Unread
 * rows render the sender in the default text variant; read rows fade to
 * muted to mimic standard inbox affordances.
 */
function renderSenderCell(_: unknown, row: MailRow): ReactElement {
  return (
    <Stack direction="row" gap="medium" align="center">
      <Avatar
        src={row.senderAvatarUrl}
        fallback={initialsOf(row.sender.split(' '))}
        alt={row.sender}
      />
      <Text as="span" variant={row.unread ? undefined : 'muted'}>
        {row.sender}
      </Text>
    </Stack>
  );
}

/**
 * Render the Subject cell: subject (heading variant), muted snippet
 * underneath, and flag badges if present. Agent-observed flags
 * (`attachment`, `calendar`) and user-togglable flags (`important`,
 * `starred`) all render here; only the latter two are user-settable via
 * the `flag` action.
 */
function SubjectCell({ row }: { readonly row: MailRow }): ReactElement {
  const { t } = useTranslation(['canvas', 'dndev']);
  return (
    <Stack direction="column" gap="none">
      <Stack direction="row" gap="tight" align="center">
        <Text as="span" variant={row.unread ? undefined : 'muted'}>
          {row.subject}
        </Text>
        {row.flags && row.flags.length > 0
          ? row.flags.map((flag) => (
              <Badge as="span" key={flag} variant={badgeVariantFor(flag)}>
                {t(`mailTriage.flags.${flag}`)}
              </Badge>
            ))
          : null}
      </Stack>
      <Text variant="muted" level="caption">
        {row.snippet}
      </Text>
    </Stack>
  );
}

/**
 * The Received cell: a short time in the language of the app.
 */
function ReceivedCell({ row }: { readonly row: MailRow }): ReactElement {
  const { language } = useTranslation(['canvas', 'dndev']);
  return (
    <Text as="span" variant="muted" level="caption">
      {formatPayloadDate(row.receivedISO, language, 'time-only')}
    </Text>
  );
}

/**
 * MailTriage — inbox-like table with four per-row actions.
 *
 * Payload is validated by the catalog before the component mounts, so the
 * cast to `MailTriagePayload` is safe. The empty `rows` array renders a
 * muted "no messages" line. When `folder` is supplied it is rendered as
 * an H2 above the table so the user knows which view the agent selected.
 *
 * `ActionButton.action` expects a `Promise`; `emit` is synchronous
 * (fire-and-forget), so we wrap each call in `Promise.resolve(emit(...))`
 * — this still gives `ActionButton` its built-in double-click guard
 * without adding artificial latency.
 *
 * @example
 * ```tsx
 * <MailTriage
 *   payload={{
 *     folder: 'Inbox',
 *     rows: [
 *       {
 *         rowId: 'msg-42',
 *         subject: 'Re: Canvas spec review',
 *         sender: 'So Hee Park',
 *         snippet: 'Left a few comments on the lifecycle section…',
 *         receivedISO: '2026-04-15T09:12:00.000Z',
 *         unread: true,
 *         flags: ['important'],
 *       },
 *     ],
 *   }}
 *   emit={(action, payload) => ws.send({ action, payload })}
 * />
 * ```
 *
 * @param {CanvasWidgetProps} props - Canvas host props (validated payload + emit).
 * @returns {ReactElement} The rendered triage table.
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const MailTriage: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const data = payload as MailTriagePayload;
  const { t } = useTranslation(['canvas', 'dndev']);

  /**
   * Column definitions, one `render` per column.
   */
  const columns: TableColumn<MailRow>[] = [
    {
      key: 'sender',
      title: t('mailTriage.columns.sender'),
      dataIndex: 'sender',
      render: renderSenderCell,
    },
    {
      key: 'subject',
      title: t('mailTriage.columns.subject'),
      dataIndex: 'subject',
      render: (_, row) => <SubjectCell row={row} />,
    },
    {
      key: 'received',
      title: t('mailTriage.columns.received'),
      dataIndex: 'receivedISO',
      align: 'end',
      render: (_, row) => <ReceivedCell row={row} />,
    },
    {
      key: 'actions',
      title: t('mailTriage.columns.actions'),
      align: 'end',
      render: (_, row) => (
        <Stack direction="row" gap="tight" justify="end" align="center">
          <ActionButton
            variant="ghost"
            icon="Inbox"
            display="compact"
            aria-label={t('mailTriage.archiveAria', {
              subject: row.subject,
            })}
            action={() =>
              Promise.resolve(emit('archive', { rowId: row.rowId }))
            }
          >
            {t('actions.archive')}
          </ActionButton>
          <ActionButton
            variant="ghost"
            icon="Reply"
            display="compact"
            aria-label={t('mailTriage.replyAria', {
              subject: row.subject,
            })}
            action={() => Promise.resolve(emit('reply', { rowId: row.rowId }))}
          >
            {t('actions.reply')}
          </ActionButton>
          <ActionButton
            variant="ghost"
            icon="Star"
            display="compact"
            aria-label={t('mailTriage.flagAria', {
              subject: row.subject,
            })}
            action={() =>
              Promise.resolve(
                emit('flag', { rowId: row.rowId, flag: 'starred' })
              )
            }
          >
            {t('mailTriage.flag')}
          </ActionButton>
          <ActionButton
            variant="primary"
            icon="Mail"
            display="compact"
            aria-label={t('mailTriage.openAria', {
              subject: row.subject,
            })}
            action={() => Promise.resolve(emit('open', { rowId: row.rowId }))}
          >
            {t('actions.open')}
          </ActionButton>
        </Stack>
      ),
    },
  ];

  return (
    <Stack direction="column" gap="medium">
      {data.folder ? (
        <Text as="h2" level="h2">
          {data.folder}
        </Text>
      ) : null}

      {data.rows.length === 0 ? (
        <Text variant="muted">{t('mailTriage.noMessages')}</Text>
      ) : (
        <DataTable<MailRow> data={data.rows} columns={columns} />
      )}
    </Stack>
  );
};

registerWidget({
  kind: 'MailTriage',
  schema: MailTriagePayloadSchema,
  actions: MailTriageActions,
  surface: 'private',
  defaultLifetime: 'session',
  component: MailTriage,
});
