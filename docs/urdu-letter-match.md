# Urdu Letter Match — game rules

Urdu Letter Match is a calm, untimed picture-pairing game for early readers. It uses five short stages so a child only sees three letters and three pictures at once.

## Learning path

1. **Stage 1:** ا → انار, ب → بلی, پ → پتنگ
2. **Stage 2:** ت → تتلی, ج → جہاز, چ → چاند
3. **Stage 3:** د → درخت, ر → ریل, س → سیب
4. **Stage 4:** خ → خرگوش, ش → شیر, ہ → ہاتھی
5. **Stage 5:** ط → طوطا, ب → بطخ, ن → ناک

The pictures are shuffled into a guaranteed non-matching starting order on every stage. Letters sit on the left and pictures sit on the right. Every unmatched letter has a large arrow handle: the child presses the arrow, drags the live line across the screen, and releases it on a picture.

## Feedback rules

- Dragging begins only from a letter's arrow. The source card receives a warm gold outline, a purple dashed line follows the child's finger or pointer, and the picture under the endpoint receives a gentle purple highlight.
- A correct pair draws a green connection, flashes a green border twice on both cards, then keeps the green border and check marks.
- A wrong pair never draws or saves a connection. Both attempted cards flash red twice, show a small cross, and give a gentle error beat on web or a short error haptic on supported phones. The arrow returns ready for another drag immediately after feedback.
- Releasing the line in empty space simply retracts it. It does not count as a mistake and does not trigger a penalty.
- Input is locked only while the brief feedback animation runs, preventing accidental double taps.

## Progress and ending

- There are no timers, lives, penalties, scores for speed, or failure screen.
- After all three pairs on a stage are correct, the stage confirms completion and automatically opens the next group of three.
- After all fifteen pairs, the game reports completion once and opens the app's normal reward celebration. Its reusable standalone completion view offers **Play again** and **Finish**.
- Completion is saved once through the app's normal local progress system. Replaying does not inflate rewards.
- When reduced motion is enabled, the same feedback remains visible but page and blink animations are replaced with short static states.

## Visual and accessibility behavior

The activity uses the supplied pastel sunrise-and-hills background with no large white panel. The lavender letter cards and compact cream picture cards follow the reference layout, with the two columns kept near the center and picture labels reserved for accessibility instead of being printed on-card. The top-right cluster contains five-stage progress, an instruction speaker, and a hint button that briefly reveals one valid connection. Every control has a spoken accessibility label, progress is exposed as a progress bar, and color feedback is reinforced with checks, crosses, and haptics.
