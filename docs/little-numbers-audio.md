# Little Numbers voice pack

All ten lessons, one through ten, use the approved introduction-first method:
one spoken Urdu introduction followed by all lessons in one Eleven v3 recording.
The introduction is removed, then each lesson is extracted at measured quiet pauses.

Each clip names its number, identifies the matching objects, invites the child to
count, counts from one to that number, and asks the child to repeat. All synthesis
text is native Urdu, including the lesson for three. Object names match the app:
apple, mangoes, butterflies, kites, fish, parrots, balloons, aeroplanes, flowers and lemons.

Voice: Devi (female, MF4J4IDTRo0AxOO4dpFR). Model: eleven_v3. Language: ur.
Stability: 0.5. Similarity: 0.75. Speed: 0.9. Seed: 9272026.
Output clips are mono 24 kHz 16-bit WAV files in assets/little-numbers/audio/.
Scripts and the 55 count markers are in scripts/number-audio-lessons.cjs.

The component and asset preloader share data/little-number-audio-sources.ts.
The timing builder uses explicit markers for the final counting sequence, so
number names in the opening explanation do not trigger object highlights.
Local character timings are approximate and scaled to measured lesson speech
boundaries. The original master is retained in output/numbers-v3-context/.
New pronunciation still needs listening review.

Regenerate with ELEVENLABS_API_KEY in the environment or piped through stdin:

```powershell
node scripts/generate-little-number-audio.cjs
```

The complete ten-lesson master is reused when its script/settings match.
--pages=1,2 selects which verified clips to install; it does not remove context.
To recut, install and rebuild all ten lessons without another API request:

```powershell
node scripts/align-little-number-audio.cjs
```

Rebuild the timing data and shared source list only:

```powershell
node scripts/build-little-number-audio-timings.cjs
```

Open output/numbers-v3-context/listen.html to listen to each number lesson.
The complete Learn gallery includes numbers after running:

```powershell
node scripts/package-learn-audio.cjs --include-numbers
```
