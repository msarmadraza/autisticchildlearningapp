# Little letters: illustrated board

The approved-direction implementation replaces the A/B design previews. Little letters, numbers and words now have dedicated illustrated activities; tracing and the remaining categories retain their existing layouts.

## Experience

- A warm illustrated classroom with a sunny window, pastel books and a soft rug, a friendly presenting bear, and a cream stitched board.
- One rounded Urdu glyph colored to match its cartoon illustration, and the full Urdu word. Glyphs have a single filled silhouette with gentle internal color shading, without strokes, shadows or extrusion. No case duplicates, spelling tiles, speech bubbles, rewards or star counters.
- Home and alphabet picker beside the board. Previous, exploration and next controls below it, with large touch targets and desktop hover labels. Buttons have a simple gently shaded face, without stacked bevels, shine lines or drop shadows. The exploration caption becomes Listen when a recording callback is supplied.
- A board-width row of letter menu cards reads right to left, with a taller yellow selected card. The visible window follows the current letter and remains full at both ends of the forty-letter inventory. Small screens show fewer cards with comfortable touch targets. The separate full-alphabet picker remains available.
- The picker opens separately, reads right to left, scrolls on small screens, and closes with Escape or Android Back. Selecting any letter resets the cue cycle.
- Forty lessons, including madd, noon ghunna, do-chashmi he and hamza. Non-initial forms use examples such as پہاڑ, ماں, پھول, آئینہ and تکیے.
- Native activity orientation remains landscape. Menus return to portrait. Browsers that cannot lock orientation show the existing rotate prompt.

## Art

The built-in image generator produced four coordinated cartoon sprite atlases (40 pictures) and a new classroom backdrop. The existing transparent presenting bear is retained. The new assets are bundled under `assets/little-letters/cartoon-objects-*.png` and `assets/little-letters/classroom-background.png`. Original atlases are preserved. No remote image requests are required at runtime. Crop bounds in `data/little-letter-art.ts` normalize the visual size without stretching or changing the originals; `letterArtColors` maps every object to a matching letter hue, including in the picker. Alif now uses a prominent ruby-red pomegranate (انار).

Urdu glyphs are deliberately not AI-generated text. `scripts/build-little-letter-glyphs.cjs` extracts outlines from the already bundled Noto Naskh Arabic Bold font and rounds sharp corners in the filled contour geometry. `LittleLetterGlyph` accepts a lesson color and adds a restrained radial tint within that single shape. All 40 forms retain their dots and counters. Rebuild with `node scripts/build-little-letter-glyphs.cjs` after changing the letter inventory or font. Generation prompts and provenance are in `docs/cartoon-letter-art-prompts.md` and `docs/classroom-background-prompt.md`.

## Audio handoff

The supplied recordings have not been added yet. Tapping the board or blue sound control currently animates the focus only. No synthesized or substitute audio is used.

`LittleLettersActivity.onAudioCue` emits `{ lessonId, kind }` when sound is enabled. The stable IDs are in `data/little-letters.ts`; `kind` cycles through `letter`, `word`, `spelling`, then repeats. For `alif`, the intended recordings are Alif; Anaar; Alif, Noon, Alif, Ray, Anaar. No spelling tiles appear during the third cue.

Connect this callback to the recording player when the audio is supplied. Cancel the previous recording on a new tap, changing letters, opening the picker, leaving the lesson, or backgrounding the app. Respect the saved sound preference. There is intentionally no simulated playback timer or fake completion indicator.

## Content references

Letter forms and non-initial examples were checked against [Rekhta's Urdu script discussion](https://www.rekhta.org/articles/urdu-lughaat-aur-lughat-nigaari-shamsur-rahman-faruqi-articles?lang=ur) and its [Choti ye and Bari ye lesson](https://wp-aamozish.rekhta.org/preview.aspx?Id=0d33908f-3225-4e55-8e8d-a2079fdb51a8&archived=no). Rare-word meanings were checked with the [Rekhta Dictionary](https://www.rekhtadictionary.com/meaning-of-zaiif?lang=ur). A native Urdu educator should approve vocabulary and pronunciation with the final recordings before release.

## Verification

Automated tests cover the 40-letter inventory, distinct art mapping, asset bounds, glyph availability, three-cue order, and responsive geometry from 320 x 240 through 1920 x 1080. Browser checks cover small landscape phones, tablets, the picker, sequential navigation, the matching exercise, and the portrait guard. Physical-device orientation behavior is not re-certified by web testing.
