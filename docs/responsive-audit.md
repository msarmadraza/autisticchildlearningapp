# Responsive layout audit

Audit scope: the existing app, followed by the approved Little words reference and the user's subsequent approval to migrate the **entire Learn feature together**. References labeled “before” describe the initial code. Existing local edits were preserved.

## Findings

| Area | Evidence | Implication and disposition |
| --- | --- | --- |
| Independent scaling | Before: `data/little-words.ts:80–147` selected height breakpoints 400/550, then capped bear at 320, board at 620, Urdu at 88, and tiles at 60/80/104 independently. | Relative proportions and gaps changed by viewport. Removed this unused layout implementation; word layout now comes from `theme/responsive.ts`. |
| Disconnected positioning | Before: `components/LittleWordsActivity.tsx:143,183,403` placed the bear and board independently with absolute coordinates. | Their baseline and separation drifted. The reference now uses one flex composition and a uniformly scaled stage. |
| Touch sizing | Before: `components/LittleWordsActivity.tsx:125` selected a 44dp exit control on short screens. `components/LessonControls.tsx` selected icons/captions from separate height thresholds. | Exit was below 48dp; controls looked inconsistent. The migrated screen supplies shared button metrics and compensates for the actual canvas transform. Defaults for other lessons are preserved. |
| Urdu line boxes | Before: `components/LittleWordsActivity.tsx:241–257` gave full words fixed height and 1.75em line height with no font multiplier cap or fitting. | Accessibility font scaling could exceed the box. The reference uses intrinsic text height, 1.8em line height, one-line fitting, and a 1.2 font multiplier cap. Android/iOS typography still requires native inspection. |
| Platform direction | Before: word root applied LTR only on native; letters/numbers/days/months use similar conditional direction, while body/animals use LTR on all platforms. `LittleLettersActivity.tsx:496,552` and game components also define reversed rows. | Implicit platform RTL could mirror the visual composition twice. The migrated canvas and rows use explicit LTR geometry; Urdu text uses RTL and each letter row is explicitly reversed. Global `I18nManager` state is not changed. Other screens remain pending. |
| Safe areas | `components/ActivityStage.tsx` already consumes top, bottom, left, and right insets before measuring content; `App.tsx` already mounts `SafeAreaProvider`. | No missing safe-area handling was found in the word shell. The new viewport context informs `ScreenStage` that insets are already consumed, avoiding double padding. Standalone stages consume all four insets themselves. |
| Rotation measurements | No `Dimensions.get()` or `I18nManager` calls found in app/components/screens/context/theme/data. `useActivitySize` is updated by layout events. | There is no module-level dimension snapshot to replace. New `useResponsive` uses live `useWindowDimensions`, safe-area insets, and measured parent bounds. |
| Other lesson formulas | `data/little-letters.ts:115`, `data/little-numbers.ts:100`, `data/little-colors.ts:39`, `data/little-animals.ts:90`; days/months/body also own layout functions. | Multiple breakpoint and scale systems remain. Audit-only in this pass; migrate each screen to the shared system after reference approval. |
| Menu token systems | `theme/learning.ts:18–25`, `theme/dashboard.ts:2–29`, `theme/games.ts`, `theme/stories.ts`; `components/ui.tsx` owns additional fixed card/button/header/padding dimensions. | Menu and activity sizing cannot currently share one proportional rule. Shared grid columns, capped content width, spacing, type, card, tile, icon, and button tokens are now available; menus are pending. |
| Fixed rails/scenes | `screens/LessonScreen.tsx:320,327` reserves fixed 72dp quiz rails; `screens/GardenScreen.tsx:278,313,324` uses fixed 341/290/234dp scenes. | Narrow and short viewports may reserve excessive space. Quiz and Garden are unchanged, pending confirmation. |
| Fixed Urdu in other lessons | `LittleDaysActivity.tsx`, `LittleMonthsActivity.tsx`, and `JorTorExpressGame.tsx` combine explicit text heights/vertical alignment with their own layouts. | Inspect and migrate individually; this reference does not claim app-wide text clipping fixes. |
| Image delivery | Words already uses `contain` for the bear and illustration; `CalmLearningBackground.tsx:38` uses `cover`. `StoryMedia.tsx:300` and `TraceScreen.tsx:375` stretch full images. `Picture.tsx:172` and `LittleLetterPicture.tsx:68` stretch uniformly scaled sprite atlases. | Preserve word assets and ratios. Full-image stretching elsewhere needs review. Sprite atlas cropping is intentional and is not changed. |

## Scope and assumptions

- The supplied screenshots describe the **app viewport**, excluding desktop browser chrome and the operating-system taskbar. The shared landscape reference is 700×340; short-side token reference is 390dp. One narrow-aspect breakpoint reflows the same JSX vertically for portrait and square previews.
- Native activity orientation locking remains unchanged. All eight Learn activities, their matching quizzes and the Learn loading presentation support portrait browser previews through the shared stage. The Learn menu uses the same tokens and a measured-width scrolling grid.
- Every production word, narration source, cue timing, progress update, motion preference, sound preference, and navigation callback is preserved. Letter rows retain logical index order, including across wrapping rows.
- No dependency was added. `react-native-safe-area-context` was already installed.
- Metric and browser checks cannot substitute for physical Android/iOS checks with real cutouts, accessibility settings, and navigation bars. Use `docs/responsive-verification.md` for that plan.

## Learn batch disposition

The independent lesson formulas in the table above are now historical findings for Learn: production activities use `responsive-foundations`, `responsive-vocabulary`, `responsive-calendar`, and `responsive-learn`, all built on `theme/responsive.ts`. Legacy data layout exports remain for compatibility with existing callers/tests; migrated screens do not call them. The quiz's fixed rails are replaced by a flex prompt/choices/navigation composition. The letter library uses a safe, scrolling grid in physical dp. Counting objects reflow into full-width portrait rows, with internal scrolling for constrained inset/display-size combinations.

The Learn menu now measures its real parent width (including the desktop sidebar), derives exact card widths from shared grid metrics, and allows long text to grow. Remaining dashboard, game, story, garden and other non-Learn audit findings are outside this batch.

Complete source is in the repository files and `docs/responsive-implementation.md`. Learn batch checks and screenshots are stored under `output/responsive-learn/`; original reference results remain under `output/responsive-system/`.
