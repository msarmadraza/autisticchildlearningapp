# Recorded Learn narration

The Learn section uses the ElevenLabs Devi voice (`MF4J4IDTRo0AxOO4dpFR`),
the `eleven_v3` model, a fixed seed, and one persistent in-app player per
activity. Page or card changes pause the current recording before replacing its
source, so clips cannot overlap.

## Coverage

- 40 Little letters recordings
- 12 Little words recordings
- 8 Rainbow room recordings
- 9 Animal friends recordings
- 8 Wonderful me recordings
- 7 Happy days recordings
- 12 Around the year recordings

All 96 non-number lessons use the user-approved introduction-first method with
Devi, Eleven v3, Urdu language, seed 9272026, stability 0.5, similarity 0.75 and
speed 0.9. Scripts and category-specific introductions are defined in
`scripts/learn-audio-lessons.cjs`. Spoken text is entirely native Urdu; Roman
text is review metadata only.

The Angoor and Anda word lessons have a targeted pronunciation revision: the
spoken letter name is explicitly vowelled `نُون` (nuun). Their replacement
clips and highlight timings come from a separate introduction-first master in
`output/word-pronunciation-fix-nuun/`. The original clips are backed up there;
the other 94 Learn recordings are unchanged. `all-words.wav` in the listening
gallery is now a compilation that includes the replacements.

To recut and reinstall these two cached revisions without a new API request:

```powershell
node scripts/regenerate-nuun-words.cjs --split-only
node scripts/package-learn-audio.cjs
```

Use this revision command for these two words. The original full word master
retains its old transcript; the general generator intentionally refuses to
reuse it with the revised scripts.

`scripts/context-learn-audio.cjs` generates one continuous master per category,
removes its spoken introduction and cuts separate lessons at measured quiet
gaps. Existing matching masters are reused. The approved letter and body
recordings are retained. Verified mono 24 kHz WAV files and local alignments
are installed under `assets/learn-audio/<category>/`; the generated source map
connects all seven pages to their existing recorded players.

Word lessons retain their spoken spelling and letter highlights. Short letter
lessons use the approved name-and-example script and only highlight the letter
and example word. Character timing is approximate: each paragraph's timestamps
are scaled to its measured speech boundaries to correct drift in long masters.
`data/learn-audio-timings.json` is rebuilt from these local alignments and actual
WAV durations. Pronunciation has not been assessed by listening for the new set.

The shared listening gallery and package are in `output/learn-v3-context/`.
Original masters remain in `output/letters-v3-all-40/`,
`output/body-v3-context/`, and `output/learn-v3-context/<category>/`.
The ten number lessons now use the same contextual engine through the separate
`scripts/generate-little-number-audio.cjs` entry point. Their audio is installed
in `assets/little-numbers/audio/`, with explicit final-count markers driving 55
object highlights. All eight Learn pages contain 106 individual clips in total.
See `docs/little-numbers-audio.md` for regeneration and counting-timing details.

The 5 November 2026 pronunciation review is installed for ten lessons:
عین، غین، بڑی یے / تکیے، رے، جیم، تے / تتلی، the تتلی word lesson,
تین تتلیاں، نیلا، and پیر. The user selected D for غین، رے، and جیم; B is
used for the other accepted corrections. The voice and model settings are
unchanged. Native lesson transcripts remain separate from the actual
pronunciation aliases in alignment metadata. See
`docs/urdu-pronunciation-review.md` for selections and timing provenance.

After recutting an older category master, restore these approved takes and
their compressed runtime copies without another API request:

```powershell
node scripts/install-reviewed-urdu-audio.cjs
```

## Regeneration

Provide the key only through the environment or standard input. Never commit it.

```powershell
$env:ELEVENLABS_API_KEY = Read-Host "ElevenLabs API key"
npm run audio:learn:generate
npm run audio:learn:build
```

To generate a subset:

```powershell
node scripts/generate-learn-audio.cjs --categories=animals,body
node scripts/generate-learn-audio.cjs --categories=letters --ids=alif,bay
```

Matching saved masters are reused for every category. Selected IDs control which
verified clips are installed; the full category remains in the master to preserve
context. To recut and install all saved masters without API calls:

```powershell
node scripts/generate-learn-audio.cjs --split-only
npm run audio:learn:build
```

The older body-only entry points remain available:

```powershell
node scripts/generate-body-audio.cjs --split-only
node scripts/body-audio-assets.cjs --install
npm run audio:learn:build
```
