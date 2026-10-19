# Focused Adventure dashboard

## Design intent

The dashboard leads with one clear action: Today’s Adventure. The child’s level is represented by the progress stroke around their circular profile picture instead of a separate home-page card. The initial progress value is 30%.

The Urdu wordmark and controls share one responsive top bar. Reading from right to left, the controls are child profile, sound and parent safety, placing the progress-ring profile in the top-right corner. The star counter, greeting, static language pill and duplicate lesson button are intentionally removed from the dashboard.

## Design tokens

Runtime tokens live in `theme/dashboard.ts`.

| Group | Token | Value |
| --- | --- | --- |
| Spacing | `xxs / xs / sm / md / lg / xl / section` | `4 / 6 / 8 / 12 / 16 / 20 / 22` |
| Radius | `control / card / hero` | `16 / 24 / 28` |
| Touch | `size.touch` | `48` minimum |
| Shell | `topbar / bottomNav` | `76 / 74` minimum height |
| Hero | `narrow / phone / tablet` | `192 / 200 / 232` minimum height |
| Breakpoints | `narrow / tablet / desktop` | `360 / 700 / 900` |
| Level | `initialProgress` | `0.30` |
| Level stroke | `track / fill` | `#EEE8FA / #7026E9` |

The existing Nunito/Noto typography and established navy, violet, sky, coral, green and yellow brand colors remain the source of truth in `theme/index.ts`.

## Component structure

- `LevelAvatar` draws the circular, accessible progress stroke and renders the selected child picture inside it.
- `LevelProfileButton` combines that avatar with the current level for the responsive top bar.
- `AdventureHero` owns separate measured copy and artwork regions. Artwork is clipped to its region, so it cannot overlap text.
- `LearningPathCard` uses an adaptive 86–118 px mascot treatment and falls back to icon + copy + arrow only at the smallest width. Copy has natural height and is never truncated.
- `DashboardStateCard` supplies loading, empty and error treatments.
- `HomeScreen` measures its actual content width, uses one column on phones and two columns where each resulting card remains readable.
- `AppErrorBoundary` exposes the recoverable error state without replacing navigation or stored progress.

## Responsive rules

1. Layout decisions use measured component width rather than an assumed device width.
2. Hero copy and mascot art are sibling regions. They never use the same horizontal space. A generated sky-and-meadow backdrop keeps the copy side calm while adding depth behind the mascot.
3. Learning-card mascots are decorative and disappear before they can squeeze copy. Essential icons, labels and arrows remain.
4. Cards use minimum heights, not fixed text heights, so translated, scaled or long content grows vertically.
5. The top bar uses a smaller wordmark below 360px while preserving 48px sound and safety targets.
6. Tablets use a two-column learning grid; desktop keeps the existing sidebar and uses the same dashboard components.
7. No dashboard element may create horizontal page overflow or cross into another tested region.

## Content states

- **Loading:** calm inline preparation message while fonts or dashboard resources initialize.
- **Empty:** friendly first-adventure placeholder if no learning paths are available.
- **Error:** accessible alert with a 48px retry action through the app error boundary.
- **Long content:** titles and descriptions wrap without line clamps; cards expand vertically and decorative art yields first.

## Validation matrix

`design-review/capture-dashboard.cjs` captures screenshots and fails when it detects horizontal overflow, out-of-bounds dashboard elements, or overlap between the top-bar groups, hero copy/art regions, or learning-card copy/art/action regions.

The maintained matrix covers 320×568, 360×800, 393×852, 412×915, 768×1024, 820×1180 and 1024×768.

