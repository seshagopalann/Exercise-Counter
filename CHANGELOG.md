# Changelog

## 1.1.0 — 2026-07-17

### Plan management

- Added visible Edit / reschedule and Delete controls to every open workout day.
- Added a confirmed action to delete all open workout days while preserving locked history and goals.
- Added exercise editing for name, rep target, weight target, and coaching notes.
- Changed exercise deletion to require confirmation and clearly state that entered sets will be removed.

### Training workflow

- Added **Last workout**, which copies previous working weights while leaving reps and RPE blank so past work cannot be logged accidentally.
- Require at least one recorded set before an exercise can be marked done.
- Added goal editing and deletion.
- Fixed repetition-goal progress so it uses the best completed set instead of always showing 0%.
- Kept finished workout logs permanently read-only across every new management action.

## 1.0.0 — 2026-07-16

- Initial offline-first PWA release.
- Added CSV plan import, exercise logging, immutable finished history, statistics, goals, Markdown export, and JSON backup/restore.
