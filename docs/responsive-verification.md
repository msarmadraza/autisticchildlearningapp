# Responsive layout verification

The approved batch migrates the complete Learn feature: Learn menu and its loading/empty/error states; letters and the letter library; numbers and countable objects; words; colors; animals; body; days; months; matching quizzes, success/replay/finish states; and the Learn route's activity loader. The user explicitly authorized this whole batch without further per-page confirmation. Non-Learn routes remain outside this change.

This document is a manual verification plan, not a record of completed tests. Pure metric tests cannot prove rendered Urdu text, native touch areas, safe-area behavior, or animation clearance. No native visual test is claimed here.

## Device matrix and orientation

Use these **viewport dimensions in dp/CSS pixels**, not screenshot dimensions including browser chrome. Test every entry with width and height swapped as well.

| Group | Portrait sizes | Expected device class |
| --- | --- | --- |
| Small phones | 360 × 640; 360 × 800 | `phoneSmall` |
| Phone | 390 × 844 | `phone` |
| Large phones | 412 × 915; 430 × 932 | `phoneLarge` |
| Tablets | 600 × 1024; 768 × 1024; 800 × 1280; 834 × 1194; 1024 × 1366 | `tablet` |
| Desktop web | 1600 × 900 and 900 × 1600 | `tablet` |
| Unfolded foldable | Approximately 720 × 720; resize through a square viewport | `tablet` |

The class comes from the **full window short side**: below 375 is `phoneSmall`, 375–409 is `phone`, 410–599 is `phoneLarge`, and 600 or more is `tablet`. Swapping width and height should retain the class and spacing scale. Insets reduce usable content space without reclassifying the device.

Native navigation currently locks lesson, tracing, balloon-pop, Harf Dhundo, and letter-match routes to landscape through `components/useActivityOrientation.ts`; this behavior is preserved. For those routes, test opening from portrait and returning to a normal route, confirm the existing rotation, and inspect the effective landscape layout. Use web resize or a component preview for their portrait layout checks. All eight Learn activities, their quizzes and the Learn loader reflow in web portrait. `StoryScreen` also has its existing separate orientation handling for video stories versus poems. Do not interpret a web portrait pass as a native portrait pass.

## Opt-in development overlay

In a development build, temporarily add `debug` to the word builder's existing `<ScreenStage ...>` in `components/LittleWordsActivity.tsx`. The stage shows width, height, scale, and device class; resize without reloading and confirm they update. `ResponsiveDebugOverlay` is also exported by `components/ScreenStage.tsx`; direct use requires `enabled`, `metrics`, and `stage` props. The `ScreenStage` debug prop supplies those metrics automatically.

The overlay is off by default and restricted to development. Remove the temporary opt-in after inspection. It should not intercept presses or replace inspection of the actual screen geometry.

## Checks required for every screen

- Capture the ready state and any loading, empty, error, selected, disabled, or completion states that the screen supports. Compare with the same state on the reference viewport.
- Keep cards and controls within all four safe-area edges. In landscape, test a cutout on both the left and right. Backgrounds should fill the viewport while content stays clear of system UI.
- Measure rendered touch targets after any stage transform: enabled buttons and tappable items must retain at least 48 × 48 dp. Confirm adjacent targets do not overlap and all controls can be pressed.
- Inspect Urdu on Android, iOS, and web: connected word shaping, dots and diacritics, generous vertical clearance, consistent right-to-left letter order, and identical alignment. Check top and bottom glyph bounds rather than only the containing box.
- Test font scale 1.3 and large display size separately and together. Confirm intended text scaling caps, readable labels, wrapping, and no collisions. Resize or rotate while the screen remains mounted.
- Compare Android gesture navigation and three-button navigation. Check navigation bars, back controls, footer buttons, and scroll endpoints on a notched device. Include an iOS home-indicator device.
- Preserve artwork aspect ratios and the existing colors, fonts, illustrations, copy, navigation, audio behavior, progress, and rewards. Exercise motion on and off and inspect the largest animated state.
- On tablets and 1600 × 900 web, content should remain centered with a bounded width. On narrow screens, scrollable content must reach its final action without horizontal overflow.

## Reference implementation: Little words

Open **Discover → Little words**. Start with grapes (`انگور`) and compare the card, illustration, mascot, letter panel, and action row with the supplied screenshots. Compare the composition within the app viewport, excluding desktop browser chrome.

| Class | What to verify |
| --- | --- |
| `phoneSmall` | At 640 × 360 landscape, the card, tile rows, Previous, Listen/Stop, and Next fit with cutout/navigation insets. Mascot shrinks or hides before colliding with learning content. Web portrait stacks/reflows without narrowing touch targets. |
| `phone` | At 844 × 390 landscape, keep the supplied short-phone composition: mascot beside the card, tile panel below, controls clear of both. Urdu dots and the picture remain fully visible. |
| `phoneLarge` | At 915 × 412 and 932 × 430, keep proportions and common action sizing; extra width must not stretch the picture or scatter controls. Check both landscape directions with a cutout. |
| `tablet` | At all tablet ratios, square foldable, and 1600 × 900 web, the centered group remains coherent, with bounded card/tile/button sizes and a full-screen background. Square/portrait web reflow must not leave a tiny landscape strip. |

Additional word-builder cases:

- Inspect the shortest and longest real words. For 2–8-letter coverage, use a temporary presentation fixture or preview input; leave production lesson data unchanged. Verify tile width plus gaps fits its panel, and any second row retains right-to-left reading order.
- For grapes, the reading sequence is `ا → ن → گ → و → ر`, visually starting at the right. Confirm audio highlighting selects that same letter across Android, iOS, and web, including when tiles wrap.
- Check the initial disabled Previous state, a middle item, and the final item. Check Listen/Stop and silent sound-off behavior. When playback is unavailable, controls must remain usable and existing failure handling must not disturb the layout.
- Resize during the word pulse and letter highlight. The mascot, art, text, tile panel, and controls must remain separate at peak animation size.
- Move Previous/Next and exit during playback. Existing callbacks, stop behavior, item order, and transition to the quiz must remain unchanged.

## Per-class verification checklist

Learn rows below are migrated and covered by the automated Learn reports. Their physical Android/iOS checks remain not run. Other rows remain future migration checks. Apply the common checks above to each row; automated browser geometry does not prove native glyph shaping or cutout behavior.

| Screen / source | `phoneSmall` | `phone` | `phoneLarge` | `tablet` |
| --- | --- | --- | --- | --- |
| Home / `HomeScreen`, `Dashboard` | Hero, greeting, and path cards fit; final card scrolls above bottom nav. | Check personalized name, progress, and dense landscape arrangement. | Grid gaps and artwork stay consistent through rotation. | Bound and center hero/grid; prevent excessive blank space between sections. |
| Discover / `LearnScreen`, `LearningHub` | Long English/Urdu titles wrap; one-column fallback remains tappable. | Every lesson has equal emphasis and a reachable full-card action. | Column changes preserve card proportions and reading order. | Center bounded grid; verify all eight categories and ready/loading/empty/error states. |
| Little letters / `LittleLettersActivity` | Letter, example picture, and controls clear the mascot and back action. | Urdu dots survive highlight/pulse and short landscape height. | Previous/Next and Listen/Stop keep shared sizes. | Cap glyph/art enlargement; maintain the lesson composition. |
| Count with me / `LittleNumbersActivity` | Largest object count fits without covering numeral or actions. | Count objects and highlighted numeral remain distinct. | Repeated illustrations keep equal aspect ratios and gaps. | Keep counting group together rather than spreading objects across the viewport. |
| Rainbow room / `LittleColorsActivity` | All eight color cards remain reachable and tappable. | Selected/speaking card enlargement clears its neighbors. | Urdu color labels and speaker icons fit uniformly. | Bound the grid; selected borders and artwork retain proportions. |
| Animal friends / `LittleAnimalsActivity` | Animal choices remain scrollable/reachable beside the main card. | Large animals and long Urdu labels fit above actions. | Selection and speaking feedback do not move controls. | Main artwork and choice strip stay balanced within a capped width. |
| Wonderful me / `LittleBodyActivity` | Eight body-part cards fit/reflow without colliding with the boy. | Body artwork, labels, and speaking indicators remain distinct. | Selected outline and all card targets retain common dimensions. | Boy-to-menu balance stays consistent; grid does not stretch into empty space. |
| Happy days / `LittleDaysActivity` | Seven-day board and selected expansion avoid back action and mascot. | Check every card's animated focused frame, not only its resting position. | Selection switches keep Urdu labels fully visible. | Bound the animated board; maintain clear spacing around enlarged cards. |
| Little months / `LittleMonthsActivity` | Twelve month cards fit/reflow and remain individually tappable. | Long Urdu month labels and speaker icons stay within their cards. | Mascot/menu proportions survive both landscape directions. | Center capped grid; do not enlarge mascot at the expense of month labels. |
| Lesson quizzes / `LessonScreen` | Question, three choices, feedback, and final action fit short height. | Test wrong-answer and correct-answer states for each quiz category. | Choices keep consistent targets and equal image frames. | Bound choices and feedback; retain logical Urdu order. |
| Magic pencil / `TraceScreen`, `TracingInk` | Canvas fits between both tool rails; library and result panels remain reachable. | Trace along edges after resize to verify drawing/input coordinates still match. | Crayons, audio/demo controls, clear, and completion keep 48 dp targets. | Cap canvas; verify ink alignment, letter library, result overlay, and controls at full size. |
| Play time / `GamesScreen`, `GamesGallery` | Featured artwork/labels fit; narrow and font-scale grid fallback scrolls. | Check all game destinations and loading/empty/error presentation. | Gallery tiles keep consistent aspect ratios through column changes. | Featured card and collectible grid stay centered and bounded. |
| Picture pals / `GameScreen` picture mode | Prompt, three choices, feedback, and Next/reward action stay reachable. | Long Urdu clues do not clip or cover pictures. | Correct/wrong choice decorations do not change row geometry. | Cap prompt/choice sizing; retain visually grouped rounds. |
| Peekaboo pairs / `GameScreen` memory mode | All six cards and Peek action fit/reflow without overflow. | Hidden, revealed, and matched cards have stable bounds. | Urdu labels/check badges fit during flips and matching. | Bound the six-card grid; keep Peek and reward actions near it. |
| Urdu Balloon Pop / `UrduBalloonPopGame` | Balloon targets stay in bounds and clear HUD/back controls. | Test moving, popped, feedback, and round-end states. | HUD labels and controls retain common sizes during animation. | Cap game field; avoid tiny targets or overly dispersed balloons. |
| Harf Dhundo / `JorTorExpressGame` | Prompt, missing-letter slot, choices, and Next fit short landscape height. | Check the longest word and correct/wrong feedback. | Urdu order remains stable when choices reflow. | Keep train/word/choice composition centered with bounded sizes. |
| Urdu Letter Match / `UrduLetterMatchGame` | Source letters and target slots remain tappable without rail collisions. | Verify feedback and selected/matched states do not cover glyph dots. | Source/target spacing stays consistent after rotation. | Bound both matching groups; verify interaction positions match the displayed art. |
| Speaking practice / `SpeakScreen` | Word choices wrap; mic/practice action and completion remain scrollable. | Word card, speech bubble, practice animation, and caption fit. | Roman/English/Urdu labels retain hierarchy without excessive enlargement. | Center capped content and keep practice controls near the word card. |
| Stories & Poems / `StoriesScreen`, `StoryMedia` | Shelf titles wrap and media choices remain reachable. | Test story and poem tiles plus empty/loading/error views where supported. | Keep artwork and badges aligned across grid changes. | Bound media shelf and preserve common card proportions. |
| Video story / `StoryScreen`, `VideoStoryPlayer`, `StoryPager` | Media controls and pager stay accessible in short landscape. | Check loading/unavailable status, progress controls, and long page text. | Video aspect ratio and pager spacing survive resize. | Bound video and text; preserve the existing fullscreen and page navigation behavior. |
| Audio poem / `StoryScreen`, `AudioPoemPlayer` | Poster, playback controls, title, and status fit its non-scrolling view. | Inspect poem text and progress/time labels at font scale 1.3. | Immersive poster sizing leaves room for playback actions. | Bound poster/player and preserve their centered relationship. |
| My garden / `GardenScreen` | Plots and sticker basket fit/reflow; every plot remains tappable. | Selected/locked/placed sticker states stay within their frames. | Decorative bear/flowers never cover plot actions. | Cap garden scene and basket; keep sticker art proportions consistent. |
| Profile / `ProfileScreen` | Long nickname, stats, avatars, and edit Save/Cancel fit; keyboard leaves actions reachable. | Test editing, saved notice, and activity history scrolling. | Level badge and avatar choices remain aligned without stretching. | Center bounded profile cards and avatar grid. |
| Parent corner / `ParentsScreen` | Setting labels wrap beside switches; session choices and expanded legal text scroll. | Check share preview, notice, and expanded reset card geometry without invoking destructive actions. | Summary stats and session choices keep equal sizing. | Bound settings, summary, and milestone preview; avoid oversized controls. |
| Celebration / `CelebrationScreen` | Animated bear/star, reward, sticker, and actions remain reachable. | Test completion with and without a new sticker. | Peak animation stays clear of heading and close action. | Bound reward stage; keep action buttons near the reward. |
| Rest with Bhalu / `SleepScreen` | Night scene, breathing card, hug, and Home remain scrollable. | Check breathing/hug states and Urdu heading clearance. | Animated halo/bear stays separate from controls. | Keep calm scene and actions centered within a capped width. |
| Onboarding / `OnboardingScreen` | All three steps, nickname keyboard, avatar/age choices, and Continue fit. | Long welcome headings and back/Explore action remain clear. | Hero/text reflow keeps artwork proportions. | Balance hero and copy with bounded widths. This component exists but is currently not mounted by `App.tsx`; verify in a preview if migrated. |
| Launch/activity loading / `PreAppLoadingScreen`, `ActivityLoadingScreen` | Logo, progress, and mascot clear inset edges in short landscape. | Inspect both first and fully loaded frames. | Progress text remains readable without layout jumps. | Cap loading composition; background covers the entire viewport. |
| Parent gate / `ParentGate` | Number pad, entered answer, retry text, Continue, and close fit. | Check wrong-answer/retry state without shifting controls. | All keypad cells and actions keep minimum targets. | Center capped modal; keypad must not expand excessively. |
| Session reminder / `SessionReminder` | Modal text and both rest/continue actions fit within safe height. | Check font-scale 1.3 wrapping and gesture-bar clearance. | Mascot does not cover the title or actions. | Bound modal and keep actions grouped beneath the message. |
| App shell / `App.tsx`, `RouteTransition` | Topbar actions, bottom navigation labels, menu, and hint remain reachable. | Test route transition, activity entry/exit rotation, and landscape menu. | Check topbar spacing and nav labels with long profile names. | Verify sidebar versus menu presentation, centered content, and overlays within safe bounds. |

## Record results

For each checked screen, record viewport, effective orientation, platform, font/display scale, navigation mode, and insets alongside a screenshot. Mark checks as pass/fail/not run. Save geometry failures separately from behavior regressions so the next approved migration can address layout without changing features.

The approved Learn batch has no further per-page confirmation gate. Record representative physical Android/iOS checks separately, and keep non-Learn routes outside the reported batch results.

