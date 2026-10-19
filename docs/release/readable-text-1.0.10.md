# Readable Urdu text — release 1.0.10

- Android package: `com.orbly.urduforkids`
- Version: `1.0.10`, version code `11`
- Bundle: `artifacts/urdu-learning-for-kids-1.0.10.aab`
- SHA-256: `AE2B052D41B6BA0F729D51AEB16DEC90956A743D1459DF34802CA04670E30CEF`

## Changes

- Weekday names use 20–32 point text on the small cards and 38–64 point text on the selected card. The board uses more horizontal space on narrow phones, allowing the complete Thursday name to fit without reducing its font size.
- Month names use 22–36 point text, sized for their card width.
- Weekday and month speaker icons sit over the illustrations, leaving the full caption width for Urdu names.
- Labels no longer automatically shrink. Their caption height accommodates the Noto Naskh Arabic font's ascent and descent, and Android's extra font padding is disabled.
- The missing-letter game's word tiles and answer choices have larger glyphs. Explicit tile width and non-shrinking text prevent the word letters from collapsing. Instructions are also larger, with enough line height for the Urdu font.
- The Android fullscreen fix from 1.0.9 is retained.

## Validation

- TypeScript check: passed.
- Existing Node tests: 200 passed.
- Android release build, release lint and AAB signature verification: passed.
- Packaged manifest: confirmed version `1.0.10`, code `11`.
- Android packager source map: all five modified lesson/game files match the final workspace source.
- Browser previews inspected at 568×320, 844×390 and 1280×720 for weekdays, months and the missing-letter game. Thursday was checked both as a small card and as the selected card.
- Final typography audits report no clipped labels or horizontal page overflow for the selected Thursday layout, months and the missing-letter game at all three sizes.
- Screenshots and layout audits: `output/typography/days-thursday/`, `output/typography/months/`, `output/typography/missing-letter/`.
- Physical Android verification remains pending; browser previews cannot reproduce every device's native text rendering.
