# Count with me: ۱–۱۰

The numbers activity uses a quiet pale sage-and-cream illustrated backdrop, the friendly bear, a cream board with a golden edge, soft Urdu numeral silhouettes, and simple controls. Decoration stays at the outer edges and the center remains open, so attention stays on the numeral and counting objects.

## Number menu

The menu fills the board width and shows all ten numbers on desktop. Smaller landscape screens show as many cards as fit at the minimum comfortable width (48 px on short screens, 64 px otherwise). The window shifts around the selected lesson and stays full at both ends; it never invents ۰ or ۱۱. The current card is taller and yellow. Tapping a card or Previous/Next updates the lesson and selection.

## Numeral shapes

The outline generator applies the bundled Noto Naskh Arabic font's Arabic-script URD language locl substitutions before rounding the silhouettes. This is essential for the Urdu forms of ۴, ۶ and ۷; selecting Persian digit Unicode points alone leaves the font's default shapes. The same generated glyphs appear on the board, menu and counting badges. Ten preserves the left-to-right order of ۱ followed by ۰. No numeral stroke or shadow is added.

## Counting objects

Each lesson repeats one distinct cartoon object exactly N times: apple, mangoes, butterflies, kites, fish, parrots, balloons, aeroplanes, flowers, then lemons. Artwork comes from the existing cartoon letter atlases, with the numeral accent matched to each object's dominant color. Quantities ۱–۵ use one row; ۶–۱۰ use a row of five and a row for the remainder.

Count advances the highlighted quantity; tapping an object counts through its position. Changing numbers resets the highlights. Accessible labels identify the actual object and count. The matching exercise uses the same illustrations through the shared CountingObjects component.

## Implementation

- data/little-numbers.ts: lessons, object choices, responsive menu and counting grid.
- components/LittleNumbersActivity.tsx: board, menu and controls.
- components/CountingObjects.tsx: shared artwork and localized count badges.
- components/LittleNumberGlyph.tsx: one filled path with gentle internal shading.
- scripts/build-little-number-glyphs.cjs: reproducible Urdu-localized outlines.
- assets/little-numbers/calm-number-background.png: static low-contrast sage background. The original garden asset and generation prompts are preserved but are no longer displayed.

Automated tests cover exact quantities, distinct objects, menu boundaries and responsive geometry. Browser review covers numeral shapes, actual object rendering, counting resets, navigation and small landscape layouts. The app's landscape orientation requirement is retained.
