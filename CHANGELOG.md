# @donotdev/canvas

## 0.5.3

### Breaking Changes

- **`MediaQueue`'s `reorder` action carries `itemId`** beside `fromIndex` and `toIndex`: positions alone moved the wrong track when the queue had changed. Migration: an agent that builds or re-validates the action adds `itemId`.

- **`validateBlock` checks every widget nested in a `Composite`** (kind, payload, surface, at any depth) and refuses the whole block when one is refused; a caller could reach a widget its access forbids by nesting it, and a bad child was only skipped.

### Minor Changes

- **Every widget text is translated (13 languages):** titles, buttons, badges, aria labels and notes were English in the code. They are the new `canvas` namespace of `@donotdev/core`, loaded with the first block. Migration: an app that overrides `canvas.*` in its `dndev` file moves these keys to a `canvas_<lang>.json` file, without the `canvas.` prefix; the Archive, Reply and Remove labels are `actions.*`, Open is `actions.open` of `dndev`, `brainSearch.match` and `brainSearch.matches` are `brainSearch.matchCount` (`{{total}}`).

- **Dates and hours follow the language of the app**, no longer the browser's. A date the agent wrote wrongly shows as written; `Alarm` showed "Invalid Date".

### Patch Changes

- **Switches, checkboxes and sliders follow the agent:** `NowPlaying`, `RoomOverview`, `Checklist` and `NumberLine` kept the first payload's value; `DeviceTile` remounted its controls and lost the keyboard focus. The shown value of a slider moves with the thumb.
- **`NowPlaying` emits `seek` and `set_volume` once per move**, when the thumb is released, not at every step.
- **`ReplyDraft` shows a body the agent rewrites**, and emits `edit` only when the text changed.
- **`Quiz` starts each turn with no choice selected.**
- **`ConflictResolver`'s second button says the time it moves the event to.** It said "+1h" and moved the event by its own duration.
- **The switches and sliders of `RoomOverview` and `DeviceTile` have an accessible name.** `FractionBar`'s buttons show their sign once.
- **`Composite`: actions of nested widgets reach `onEvent`.** They were all dropped. The event keeps the block's `widgetId` and names the child in `childId`.
- **A slider you hold stays under your thumb** when the agent sends a new value; `seek` could jump to the agent's position.
- **`DaySchedule`:** the title opens the event (no longer the whole card), and the done button is named after the event.
- **`Checklist`'s "Add item" sends the translated label** as the new item's text, no longer "(new item)".

## 0.5.0

- No change; version aligned with the framework.

## 0.1.43

### Patch Changes

- Updated dependencies [98d641c]
- Updated dependencies [a4c57d7]
- Updated dependencies [2b8210a]
  - @donotdev/core@0.1.43
  - @donotdev/components@0.1.44
