# Urdu learning for kids

A complete, locally powered React Native + Expo frontend for ages 2–6. Bhalu, a golden bear in a turquoise hoodie, guides a warm, illustrated world of Urdu discoveries.

## Repository contents

The repository includes the app source, Android project, local fonts and illustrations, tests and development scripts. Audio recordings, generated web exports, demo video files and asset archives are kept outside the current Git tree. The visual lessons, tracing, games and local progress run from a clean checkout. Lesson narration, music, effects and recorded poems are silent until the corresponding recordings are restored locally at their original paths under assets/. Hosted story videos use their existing online URLs.

Install dependencies after cloning with `npm ci`. Generated exports in `output/`, installed dependencies, build caches, old release mappings, local account screenshots, and private credentials or release signing keys are excluded. For a signed Android release, supply your own private `android/keystore.properties` using `android/keystore.properties.example` as a guide.

## Run on your phone

Requires Node.js 22.18+ (Node 24 recommended, including for the test suite).

```bash
npm install
npx expo start
```

Install **Expo Go**, connect the phone and computer to the same Wi-Fi, and scan the terminal QR code. Android: scan inside Expo Go. iPhone: scan using Camera. If a network blocks LAN access, try `npx expo start --tunnel` (Expo may offer to install its tunnel helper).

This project deliberately uses **Expo SDK 54 / React Native 0.81** for physical-device Expo Go compatibility. See [Expo's current device compatibility guidance](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/). If your installed Expo Go version differs, use the matching build from [Expo Go downloads](https://expo.dev/go).

```bash
npm run web       # browser preview, also responsive to phone sizes
npm run typecheck
npm test
npx expo export --platform all
```

## Explore

Tracing and all eight lessons use a full-screen landscape layout. Tracing has a plain pale background with no mascot. Little letters has a classroom board and a row of letter menu cards; numbers has a counting board on a quiet sage illustrated background; Little words pairs the full Urdu word and illustration with matching single-color letter boxes on a quiet cream-and-lavender background. The active spelling box brightens while the others fade. Rainbow room presents the six supplied colour cards in a responsive 3×2 grid with Bhalu and a quiet classroom background. Dashboard and category menus lock to portrait on native phones. The activity shell hides the dashboard bars, and lesson rewards are saved in place. Crayons and the full tracing/letter libraries open only when requested. The existing tracing engine, ordered strokes, and reduced-motion demonstrations are preserved. See [the word activity handoff](docs/little-words.md) for word speech behavior and [the colour activity notes](docs/little-colors.md) for its silent touch interaction.

`expo-screen-orientation` applies the native lock when routes change and when the app returns from the background. Native requests are serialized so returning quickly to a menu ends in portrait. iOS supports both orientations in its build configuration, starts in portrait, and requires full-screen mode for the lock. Browsers show a rotate-phone prompt in portrait, because browser rotation cannot be enforced consistently. Rebuild an existing standalone app to include the new native module; an old APK will not gain it from a JavaScript refresh. See [Expo's orientation documentation](https://docs.expo.dev/versions/v54.0.0/sdk/screen-orientation/).

- Three-stage onboarding with Bhalu, a nickname, picture and age preference.
- Illustrated home dashboard, eight learning categories, picture cards and mini quizzes.
- 32 Urdu tracing letters using the supplied SVG artwork. Ink fills each stroke from border to border as tracing advances, while preserving the letter's inner openings. Three directional arrows blink in order, rotate with each curve and follow finger progress. Ordered strokes, dots, replay demonstrations, gentle resume guidance and saved tracing stars work locally. See [the tracing feature handoff](docs/tracing-feature.md).
- Urdu Balloon Pop leads the games section with 12 progressive target letters and three successful pops to reinforce each target. Every round introduces the target Urdu letter inside one large golden balloon, then docks it in the corner before four playable balloons rise fully from below in irregular, randomized waves. A custom all-gold learning object also floats through each round—such as **س → سیب**—and tapping it expands the object into a centered, dimmed-focus reveal with its Urdu word. The balloon art uses clean rounded ties with no white shine strips. Correct pops send the letter into its collection trail. The mascot is intentionally absent so the moving letters stay in focus, and the game is silent for now.
- Urdu Letter Match presents three calm stages of three pairs: **ا–انار, ب–بلی, پ–پتنگ**, then **ت–تتلی, ج–جہاز, چ–چاند**, then **د–درخت, ر–ریل, س–سیب**. Each letter sits on the left with its own arrow handle; children drag a live line to a picture on the right. Correct pairs receive a green double blink and saved connector; wrong drops never connect and receive a red double blink plus a gentle beat or device haptic. Empty-space drops quietly retract. The mascot, copy and large white panel are intentionally absent over a generated low-distraction pastel background. Stages advance automatically after all three pairs, with no timer, lives or failure screen. See [the complete game rules](docs/urdu-letter-match.md).
- Harf Dhundo picture-led missing-letter play, Picture Pals matching and Peekaboo Pairs memory, including a helpful peek.
- Five playable recorded Urdu poems, plus two illustrated story previews marked as coming soon.
- Caption-led “Say hello” practice, a placeable sticker garden, progress celebrations and a cosy rest screen.
- Parent corner behind a simple grown-up arithmetic gate: settings, local progress, screenshot-ready milestone card, explicit text sharing and confirmed reset.
- Gentle, optional playtime reminders after 3, 5 or 10 active minutes. Reminders wait for a browsing screen and never interrupt a tracing stroke or game round.
- Phone bottom navigation and a wider sidebar layout for tablets and browser previews.

## Real versus mocked

**Real:** all frontend navigation and touch actions, drawing, game logic, recorded Urdu narration and sound effects, captions, mascot animations, haptics on supported phones, local progress/settings/garden persistence through AsyncStorage, parent gate, and the phone's text share sheet.

**Intentionally absent:** microphone recording, pronunciation recognition, accounts, cloud syncing, purchases, analytics, push notifications and remote backend APIs. The app's data layer is local-first: progress, settings and rewards are persisted through AsyncStorage without an account. Speaking practice never pretends to listen or score. Age is a saved profile preference; these starter activities currently share the same curriculum. Sharing opens a text message; the illustrated milestone card can be screenshotted.

Fonts and illustrations are packaged locally. Story videos require a connection to hosted media. Expo Go requires the development server. Standalone builds package the local content available at build time. Media integrity tests are skipped in a checkout without the local recordings.

Completed activities earn stars and one new garden sticker; replaying does not inflate rewards. No reward is lost for missing a day. Progress is device-specific. Parent corner → Reset progress returns to first-run onboarding.

## Design asset handoff

The supplied Canva SVGs are preserved byte-for-byte in `assets/user-svg/` for future native SVG rendering or print exports. The supplied glossy lesson illustrations are copied into `assets/user-art/`, with edge-cleaned transparent cutouts in `assets/user-art/cutouts/` used by the lesson grid so each card inherits its own pastel background instead of showing a white rectangle. They remain local, offline assets. The app uses responsive `Image` sizing so these high-resolution source illustrations stay crisp on high-density phones while avoiding network calls.

## Structure

```text
App.tsx                  Responsive shell, navigation and local font loading
components/              Touch controls, mascot, illustrations, captions, parent gate
screens/                 15 screens, including three-stage onboarding
context/                 Navigation and persistent progress context
data/                    Urdu content, stories and pure reward logic
theme/                   Bear-inspired palette and typography
assets/art/              Generated mascots, 36 learning objects, scenery and icon
assets/review-v2/        High-quality mascot, feature and scene art used in the UI
assets/balloon-pop/      Local generated playground scene for Urdu Balloon Pop
assets/letter-match/     Nine local generated object cutouts for Urdu Letter Match
assets/user-art/         Supplied high-resolution category illustrations
assets/user-svg/         Original supplied SVG exports, preserved unchanged
tests/                   Progress, persistence validation and timezone tests
docs/animation-audio-brief.md  Detailed production brief for your next media delivery
docs/art-prompts.md       Image generation prompts and sprite layout specifications
docs/qa-notes.md          Validation results and remaining device checks
```

**Media handoff:** start with [the animation and audio brief](docs/animation-audio-brief.md). It includes exact mascot poses, clip timing, transparent export formats, Urdu/romanized recording scripts, effects, filenames and the component integration points.

**Urdu Letter Match art:** the reproducible built-in ImageGen prompt set and subject list are recorded in [the matching-game art handoff](docs/urdu-letter-match-art-prompts.md).

**Validation:** The automated suite covers progress, tracing, fill behavior and game curriculum logic. Android/iOS Hermes and web bundles have been exported successfully. Browser interaction checks cover onboarding, lessons, correct/retry answers, games, real pointer tracing, border-fill demonstrations, stories, rewards, garden persistence, parent settings and responsive phone layouts. No physical iPhone or Android device was attached; physical-device checks remain for the receiving phone.
