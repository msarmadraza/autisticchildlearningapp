# App audio

The app bundles the generated Urdu teacher recordings, all 24 generated effects, and the quiet dashboard music loop. Playback uses local assets without an ElevenLabs key or network generation at runtime.

`audio/app-audio.ts` is the playback entry point. `audio/audio-controller.ts` owns reusable players, separates interface effects from reward feedback, cancels late seeks on mute/navigation/background, and reduces effect levels during narration. `components/useAppAudio.ts` installs it in the app shell and releases its resources on unmount.

| Location or action | Sound |
| --- | --- |
| Home dashboard, after loading | Storybook Garden, quiet repeating music |
| Ordinary buttons, category/card selection | Button tap, card selection |
| Start a lesson or game; next/back | Play start, forward/back swoops |
| Library, parent gate, menus | Panel open/close |
| Sound or motion setting changes | Toggle click; sound-off immediately silences playback |
| Listen again or replay | Replay ripple before or quietly beneath the voice |
| Story scene controls | Page turn |
| Balloon burst | Balloon pop |
| Peekaboo card / Picture Pals tile | Card flip |
| Lift a matching letter; correct drop | Letter pickup, puzzle snap |
| Correct/incorrect answer; hints | Correct chime, gentle retry, hint sparkle |
| Accepted tracing movement | Quiet pencil loop, stopped on lift, inactivity, narration or exit |
| Trace stroke / clear | Trace step, eraser swish |
| Number objects lighting up | Counting tick |
| Earned stars / activity completion / actual new level | Star collect, completion flourish, level-up |

Music stops on leaving Home. The Home speaker button saves a preference for the dashboard music loop. The app-wide Voice & sound setting controls music, effects, narration and story media. App backgrounding and browser tab hiding pause playback; returning does not replay old effects. Web background music waits for the first tap or key press, in accordance with browser autoplay behavior.

Teacher narration remains in the generated Learn, number, game and tracing source registries. The poem MP3s remain lesson content. The former synthetic Letter Match error oscillator was removed, and the unused old loading tune was moved from assets to `output/previous-audio/` so it is excluded from the app.

Validation: `npm run typecheck`, `npm test`, and `npx expo export --platform web --output-dir output/audio-integrated-app/web --max-workers 2`. Playback controller tests exercise pending seek cancellation, resource disposal, foregrounding, browser gesture gating, mute, narrator priority, and repeated taps. Browser playback checks are recorded under `output/audio-integrated-app/`.
