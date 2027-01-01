/**
 * @fileoverview The texts canvas widgets derive from a payload
 *
 * @version 0.1.0
 * @since 0.5.3
 * @author AMBROISE PARK Consulting
 */

import { formatDate } from '@donotdev/core';

/**
 * A payload's date in the language of the app. Payload schemas only guarantee a string:
 * one that is not a date shows as the agent wrote it.
 *
 * @param iso - The payload's date
 * @param language - The language of the app (`useTranslation().language`)
 * @param format - Preset or options of `formatDate`
 * @returns The text to show
 *
 * @example
 * ```ts
 * formatPayloadDate('2026-04-15T09:00:00Z', 'en', 'time-only'); // "09:00 AM" (UTC app)
 * ```
 *
 * @version 0.1.0
 * @since 0.5.3
 */
export function formatPayloadDate(
  iso: string,
  language: string,
  format: Parameters<typeof formatDate>[2]
): string {
  return formatDate(iso, language, format) || iso;
}

/**
 * The two letters an `Avatar` shows without a picture: the first letter of the first two
 * words that have one.
 *
 * @param words - A sender's words, or a track's title and artist
 * @returns One or two capitals, `?` when there is no letter
 *
 * @example
 * ```ts
 * initialsOf('So Hee Park'.split(' ')); // "SH"
 * ```
 *
 * @version 0.1.0
 * @since 0.5.3
 */
export function initialsOf(words: readonly string[]): string {
  const letters = words
    .map((word) => [...word.trim()][0])
    .filter((letter) => letter !== undefined)
    .slice(0, 2);
  return letters.join('').toUpperCase() || '?';
}
