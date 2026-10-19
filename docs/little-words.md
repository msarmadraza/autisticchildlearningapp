# Little words

The word activity has its own composition: a large illustration beside the complete Urdu word, with separate pastel letter boxes underneath. The smaller presenting bear and familiar Home, Previous, sound and Next controls connect it to the letter and number activities. There is no word menu or picker.

The twelve lessons start with انڈا (Anda), followed by fruits, animals and familiar classroom objects. Each letter box uses the same bundled Urdu glyphs as Little letters. Boxes read right to left; the full word uses connected Noto Naskh Arabic text. The egg spells ا، ن، ڈ، ا — Alif, Noon, Ddaal, Alif. Repeated letters keep separate boxes. Alif madd in آم remains one box.

All twelve word illustrations use the same polished transparent 3D asset system as Little Letters. Eight shared vocabulary items reuse their exact letter-lesson artwork, while egg, banana, grapes and watermelon have dedicated word-only cutouts under `assets/learning-objects-3d/`. No word lesson uses emoji rendering.

Words and numbers use separate warm, softly painted classroom backgrounds inspired by the supplied room reference. Shelves, plants and windows stay at the far edges, leaving the center quiet behind the lesson board.

## Interaction and recording handoff

The speaker button alternates **whole word → spelling → whole word**. Its caption shows the next action: Word or Letters. All letter boxes use the lesson's single accent color, matching the object panel and complete Urdu word. During spelling, the current box fills with the bright accent color and grows slightly while every other box fades; focus then advances through the letters in spoken right-to-left order. Navigation and backgrounding reset the sequence. Reduced motion and the saved sound preference are respected.

The default player uses the bundled Urdu voice recordings through `expo-audio`. A word tap plays the complete Urdu word. The next tap plays each letter name in sequence while its matching box is highlighted. Stopping, navigating, muting or backgrounding cancels both playback and focus.

`LittleWordsActivity.onAudioCue` remains the playback handoff. It receives `{ lessonId, kind, letterIds }` plus `{ focusLetter }` controls. For the first word, the ID is `anda`; kinds alternate `word` and `spelling`, and letter IDs are `["alif", "noon", "ddaal", "alif"]` in spoken order. The recording player calls `focusLetter(index)` as each recorded letter begins and `focusLetter(null)` at completion. The callback returns a cancellation function, which the activity invokes on the next tap, navigation, mute, backgrounding, or unmount.

## Verification

Unit coverage checks complete-word reconstruction, the egg's exact spelling, bundled glyph availability, alternating cue order, and landscape layouts from 320 × 240 to 1920 × 1080. The existing matching activity now uses the same six word lessons and illustrations, with its existing reward and replay behavior.

The 106-test suite and TypeScript checks pass. Tests cover the complete spelling-focus sequence as well as all earlier word, letter, number, responsive-layout, tracing and progress behavior. Physical devices have not been re-tested in this change.
