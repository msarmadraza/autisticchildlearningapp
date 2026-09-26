# حرف ڈھونڈو — Missing Urdu Letter

The former Word Train activity is now a picture-led missing-letter game. Its
existing `jorTor` route and `game-jor-tor` completion id remain stable so saved
progress and navigation keep working.

## Play rules

- Each round shows one familiar picture and one Urdu word split into large
  right-to-left letter tiles.
- Exactly one tile is blank and marked with a question icon.
- Three large colored letter choices are shown below the word.
- A wrong choice shakes, receives a red mark, and unlocks again after a short
  pause. The child stays on the same word.
- A correct choice pops into the blank, receives a green check, and completes
  the spoken word. The next round begins automatically.
- The lightbulb is an optional icon-only hint. It highlights and speaks the
  correct letter without adding instructional copy to the play area.
- Eight completed words finish the session. Restart and Home remain icon-only.

## Learning sequence

The eight rounds move from first letters in short words to middle letters, ending
letters, and a final contrast between Urdu `ھ`, `ہ`, and `ح`. Every round has
three unique choices and exactly one valid answer.

The refreshed activity uses the supplied meadow background with a light blur,
two large glassy cards, and a unique soft-3D picture and accent color for every
word. The removed `گل` and `باغ` rounds are no longer part of the journey.

## Feedback and accessibility

- Wrong: short horizontal shake, red badge, light haptic feedback where
  supported.
- Correct: spring animation, green confirmation, sparkles, optional Urdu word
  speech, then automatic progression.
- Reduced-motion mode keeps the feedback and shortens the transition without
  depending on movement.
- Pictures, choices, hint, sound, progress, back, restart, and home controls all
  carry screen-reader labels; status changes use a hidden live region.
