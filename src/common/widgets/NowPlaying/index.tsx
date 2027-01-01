/**
 * @fileoverview NowPlaying canvas widget
 * @description Household-surface widget rendering the currently-playing
 *   track plus transport controls (prev / play-pause / next), a scrub
 *   slider (position), and a volume slider. Self-registers with the
 *   canvas catalog at module import time so `widgets/index.ts` only has
 *   to add the `import './NowPlaying';` line.
 *
 *   The component never calls the media backend directly — every user
 *   interaction emits a catalog-validated action back to the agent via
 *   the `emit` prop supplied by `CanvasHost`. The agent decides what to
 *   do with it (policy check, tool call, state update).
 *
 * @version 0.0.1
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

import type { FC } from 'react';

import { Avatar, Button, Card, Stack, Text } from '@donotdev/components';
import { useTranslation } from '@donotdev/core';

import {
  NowPlayingActions,
  NowPlayingPayloadSchema,
  type NowPlayingPayload,
} from './schema';
import { registerWidget } from '../../catalog';
import type { CanvasWidgetProps } from '../../types';
import { PayloadSlider } from '../shared/controls';
import { initialsOf } from '../shared/text';

/**
 * NowPlaying — current track + transport + volume + scrub.
 *
 * Payload is validated by the catalog before the component mounts, so the
 * cast to `NowPlayingPayload` is safe. The sliders follow the latest payload
 * and emit once per move, when the thumb is released.
 *
 * @example
 * ```tsx
 * <NowPlaying
 *   payload={{
 *     trackId: 'abc',
 *     title: 'Levitating',
 *     artist: 'Dua Lipa',
 *     positionSec: 12,
 *     durationSec: 203,
 *     volume: 60,
 *     playing: true,
 *   }}
 *   emit={(action, payload) => ws.send({ action, payload })}
 * />
 * ```
 *
 * @version 0.0.1
 * @since 0.0.1
 */
export const NowPlaying: FC<CanvasWidgetProps> = ({ payload, emit }) => {
  // why: payload is valibot-validated against this widget's schema (validateBlock) before render
  const data = payload as NowPlayingPayload;
  const { t } = useTranslation(['canvas', 'dndev']);

  const onPlayPause = (): void => {
    if (data.playing) {
      emit('pause', { trackId: data.trackId });
    } else {
      emit('play', { trackId: data.trackId });
    }
  };

  const onPrev = (): void => emit('skip_prev', {});
  const onNext = (): void => emit('skip_next', {});

  return (
    <Card elevated>
      <Stack direction="column" gap="medium">
        <Stack direction="row" gap="medium" align="center">
          <Avatar
            src={data.coverUrl}
            fallback={initialsOf([data.title, data.artist])}
            alt={data.album ?? data.title}
          />
          <Stack direction="column" gap="tight">
            <Text as="h3" level="h3">
              {data.title}
            </Text>
            <Text variant="muted">{data.artist}</Text>
            {data.album ? (
              <Text variant="muted" level="caption">
                {data.album}
              </Text>
            ) : null}
          </Stack>
        </Stack>

        <PayloadSlider
          level={data.positionSec}
          min={0}
          max={data.durationSec}
          step={1}
          onCommit={(positionSec) => emit('seek', { positionSec })}
          aria-label={t('media.position')}
        />

        <Stack direction="row" gap="tight" justify="center" align="center">
          <Button variant="ghost" icon="SkipBack" onClick={onPrev}>
            {t('actions.previous')}
          </Button>
          <Button
            variant="primary"
            icon={data.playing ? 'Pause' : 'Play'}
            onClick={onPlayPause}
          >
            {t(data.playing ? 'actions.pause' : 'actions.play')}
          </Button>
          <Button variant="ghost" icon="SkipForward" onClick={onNext}>
            {t('actions.next')}
          </Button>
        </Stack>

        <PayloadSlider
          level={data.volume}
          min={0}
          max={100}
          step={1}
          onCommit={(volume) => emit('set_volume', { volume })}
          showValue
          aria-label={t('media.volume')}
        />
      </Stack>
    </Card>
  );
};

registerWidget({
  kind: 'NowPlaying',
  schema: NowPlayingPayloadSchema,
  actions: NowPlayingActions,
  surface: 'household',
  defaultLifetime: 'persistent',
  component: NowPlaying,
});
