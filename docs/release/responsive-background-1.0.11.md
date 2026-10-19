# Responsive tracing background — release 1.0.11

- Package: `com.orbly.urduforkids`
- Version: `1.0.11`, version code `12`
- Bundle: `artifacts/urdu-learning-for-kids-1.0.11.aab`
- SHA-256: `567ADC64840953B6B544E98F7F52FEFE91B65A922843CE64B45F64E1A62E866D`

## Cause and fix

React Native's Android `Image` component supplies the bundled asset's intrinsic width and height before applying the component's styles. The shared activity background used absolute positioning without explicitly overriding these dimensions, leaving an oversized image clipped by the activity viewport. This explains why the supplied screenshot showed only the upper-left part of the garden.

The shared background now explicitly uses `width: "100%"` and `height: "100%"`. All four activity backgrounds therefore size to their viewport. The tracing background uses `stretch` to show the entire decorative artwork edge to edge at each landscape screen ratio, including both trees and the foreground. Its standalone fallback uses the same mode. The tracing canvas, mascot and controls retain their independent sizing.

The fullscreen and readable-text changes from 1.0.9 and 1.0.10 are retained.

## Validation

- TypeScript: passed.
- Existing Node tests: 200 passed.
- Android release build, release lint and AAB signature verification: passed.
- Packaged manifest: confirmed version `1.0.11`, code `12`.
- Packager source map: both modified background files match the final workspace source.
- Tracing screenshots inspected at 568×320, 844×390, 952×428 and 1280×720.
- At all four sizes, the background bounds match the full viewport, start at `(0, 0)`, and cause no horizontal page overflow.
- Shared-stage smoke check: the missing-letter game was inspected at 844×390.
- Review artifacts: `output/responsive-background/trace/` and `output/responsive-background/game/`.
- Physical Android verification remains pending; the browser previews do not reproduce native image measurement.
