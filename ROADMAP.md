# Orbit Rescue

[Arcade](https://tg-arcade.peppylace32.chatgpt.site/) · [Game source](dist/game.js)

## Vision

Make a one-thumb rescue feel tense, fair and worth one more flight. Each pod should feel like a person brought home.

**Playtest question** — Can a first-time player explain a miss and improve on the next run?

## Playable baseline · 16 December 2026

Switch between two orbital lanes, recover 20 pods before three misses, and chain catches for a multiplier. A best score stays on the device.

**Start in** dist/game.js (orbitRun, frame, paint), dist/index.html

## Proposed roadmap

### First contribution · Make a miss understandable

Add a short fading mark at the missed crossing and a matching life-loss cue. Show the last streak in the flight summary.

**Acceptance checks** — A catch never draws a miss. One miss costs one life. With audio off and reduced motion the player can still identify the missed lane. Pause and resume do not advance the crossing.

### Next

Give each group of five survivors a short radio message and a different colour-coded supply ship with a distinct silhouette.

### Later

Offer a separate endurance route with its own record so the original score remains comparable.

Work in a feature branch. Include repeatable test evidence and ask another contributor to review. Update this document as changes ship.
