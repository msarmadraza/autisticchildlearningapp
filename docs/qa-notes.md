# Functional QA notes

## Automated checks

`npm test` passed **15 of 15 tests** using Node 24.13.0. The suite imports the actual TypeScript progress reducer through Node's built-in type stripping.

Covered behavior:

- Clean/reset defaults and malformed root storage values.
- First completion awards, input immutability, and repeat-completion idempotence.
- Ordered unique sticker awards, including activities beyond the complete collection.
- A replay on a new day records activity without farming rewards.
- Negative and nonfinite star rewards do not remove or corrupt earned stars; subsequent valid rewards still work.
- Saved settings, duplicate removal, recognized sticker validation, invalid primitive filtering, numeric bounds, nickname length, and unknown-key removal.
- Actual JSON save/restore round trip.
- Local calendar formatting, leap day, year boundary, and a subprocess in `Asia/Karachi` proving local-day behavior across UTC midnight.
- Restored calendar dates reject impossible month/day combinations while retaining genuine leap days.

The tests exercise progress data functions. They do **not** simulate React Native navigation, native AsyncStorage implementation, drawing gestures, a live device share sheet, or an Expo Go runtime.

## Read-only implementation review

- AppProvider hydrates local state before showing application children and sanitizes restored values.
- Progress writes are serialized through a promise queue to preserve update order.
- A ref provides the latest progress state to completion handlers, so rapid repeat completions cannot duplicate stars.
- Parent content renders only after the parent challenge is unlocked; exiting the parent route resets that unlocked state.
- Core tab navigation resets the stack. Activity routes push onto it; hardware Android back is handled.
- Reset restores onboarding defaults and removes the separate saved garden layout.
- Garden restoration filters placements against actually earned stickers. Moving a friend clears its previous spot.
- Native sharing is initiated only from a parent screen after its gate, with aggregate progress and no child's name in the payload.

## Resolved review findings

All four findings from the initial review have been addressed:

1. **Home weekly row:** the implementation now computes each current-week day's actual local calendar key, so historical sessions do not incorrectly tick this week.
2. **Parent playtime setting:** SessionReminder now supports the saved 3/5/10-minute active-play target. It waits for a browsing screen and offers an optional gentle break without interrupting an activity.
3. **Malformed calendar data:** restoration compares parsed calendar components through `localDay` and rejects impossible dates. A focused regression test covers invalid month/day ranges, non-leap February, and valid leap day.
4. **Nonfinite internal rewards:** `finishActivity` accepts only finite star rewards. A focused regression test covers NaN, Infinity, and negative Infinity and proves later valid rewards still accrue.

## Browser and build verification

The implementation owner confirmed browser verification at **390 × 844** and **360 × 800** mobile viewports, covering:

- Onboarding and entry into the main app.
- Lesson retry feedback, correct answers, and reward collection.
- Garden sticker placement and persistence after reload.
- Parent gate and settings, plus the cosy-rest screen.
- Four story pages and the story completion reward.
- Four picture-match rounds and completion reward.
- Three memory-game pairs.
- Actual pointer drawing along Alif's tracing path and its completion reward.

**Web, iOS, and Android exports passed.** Export success verifies bundling, not a physical native-device run.

No actual physical phone/Expo Go session or outgoing share operation was tested. Native haptics, operating-system share-sheet behavior, and touch feel on a phone still need device verification. The unit suite does not simulate these native behaviors, and no message was sent through a share target.

No application source files were modified by this QA pass; it owns only the test suite and this document. Browser checks and export results above were supplied by the implementation owner.
