# Around the year — months lesson

Open Discover → Around the year. Twelve illustrated Urdu month cards appear in a four-column, three-row grid beside Bhalu. The scene reuses the text-free classroom from the body-parts lesson and the existing curious-pointing Bhalu. A blue home button returns to the dashboard. There is no page heading or footer.

Each month has a new 3D illustration, bundled under `assets/little-months/`. The full built-in imagegen prompts are saved in that folder's `prompts.md`. Illustrations are decorative memory cues for the month names, not a calendar or location-specific weather forecast. Urdu labels and speaker icons are native UI. Pastel card backgrounds match the sampled illustration edge colors.

The entire card is tappable. Selection adds a green border and speaks the Urdu month name using an installed Urdu voice. Repeat taps stop active speech; changing cards cancels earlier requests. Speech also stops when leaving the page, changing sound preferences, rotating to portrait, or backgrounding the app. Missing Urdu voices and muted sound receive in-card feedback. Press animation respects the motion preference.

Exploring all twelve cards saves `lesson-months` once through the existing completion logic. The layout preserves all twelve choices in landscape; portrait uses the existing rotation prompt. Narrow cards move the decorative speaker indicator above the caption to keep the Urdu name legible.

## Validation

TypeScript passed, all 116 automated tests passed, and the production web export succeeded (`artifacts/months-web`). Layout tests cover 568×320 through 1920×1080, checking four columns, three rows, touch targets and space for illustrations. The development server returned HTTP 200. All twelve generated illustrations were visually inspected. An interactive browser review could not be completed because both available UI-control tools failed to initialize; actual Urdu playback remains dependent on an installed Urdu voice.
