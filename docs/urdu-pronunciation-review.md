# Urdu pronunciation review — 5 November 2026

The user approved D for غین، رے، and جیم after the second listening round.
Those three takes and B for the other previously accepted pronunciations
are now installed in the project. The original A/B listening comparison is
retained in `output/pronunciation-review-2026-11-05/listen.html`.

Both versions use the existing Devi voice (`MF4J4IDTRo0AxOO4dpFR`), Eleven v3,
Urdu, seed 9272026, stability 0.5, similarity 0.75, and speed 0.9. A uses
standard Urdu spelling; B adds vowel marks to guide pronunciation. Both
include complete affected lessons, including the word spelling and counting
sequences. Both masters start with an Urdu introduction that is removed at a
measured quiet gap before the first lesson.

Coverage: عین، غین، بڑی یے / تکیے، رے، ڑے، جیم، تے / تتلی، the complete تتلی
word lesson, تین تتلیاں, نیلا, and پیر. The user clarified that “gmm” meant
جیم. Both رے and ڑے are included because “ree” was ambiguous.

The gallery provides each current recording, A and B comparisons, full
compilations, and local choice saving with copy/download buttons. Technical
checks cannot determine whether the pronunciation is acceptable; the user
must listen before choosing revisions.

Generate previews using a key in the environment or piped through standard
input. Never save the key in a script or commit it.

```powershell
node scripts/preview-urdu-pronunciations.cjs --dry-run
node scripts/preview-urdu-pronunciations.cjs
```

Existing saved masters are reused. To rebuild the gallery and cuts without
any API call or API key:

```powershell
node scripts/preview-urdu-pronunciations.cjs --split-only
```

The B master returned collapsed character timestamps for the final lesson.
Its preview cuts use the eleven distinct paragraph pauses, cross-checked
against usable timestamps. No replacement character timings were invented.
The reviewed installer recovers local word and counting timings from the
original API response and measured speech boundaries. Monday has no timed
highlights; its unavailable character times are explicitly marked as
estimates. The original master and API timing response are retained.

`validation.json` records the voice settings, cut durations, removed lead-in,
and confirmation that runtime audio files remained unchanged during preview
generation. Preview commands do not install their results.

## Second listening round

The user reported that غین sounded like “gayen” instead of “gayien,” رے
started with a d sound, and جیم still sounded like “gmm.” The other sampled
pronunciations were accepted, without an explicit A/B selection.

`scripts/preview-urdu-pronunciations-round2.cjs` generates only these three
lessons into `output/pronunciation-review-2026-11-05-round-2/`. Each take has
its own sound-specific Urdu warm-up and a disposable ending. Both are removed
at measured pauses, retaining the full lesson and its initial consonant.
The same Devi voice, model, seed, and voice settings are retained.

Option C uses stronger Urdu vowel and sukoon markings. Option D uses the
alternative spelling `غَئین` for غین and inline phonetic spellings `/reː/` and
`/dʒiːm/` for رے and جیم. The user selected D for all three. The first IPA غین attempt ended
early and is retained separately under `masters/d-ghain/`; it is excluded
from the gallery. The replacement take is in `masters/d-ghain-respelling/`.

```powershell
node scripts/preview-urdu-pronunciations-round2.cjs --dry-run
node scripts/preview-urdu-pronunciations-round2.cjs
node scripts/preview-urdu-pronunciations-round2.cjs --split-only
```

The second-round preview command verifies that runtime Learn recordings and
all original review samples remain byte-for-byte unchanged during generation.

## Installed recordings

`scripts/install-reviewed-urdu-audio.cjs` installs the cached reviewed takes,
updates compressed runtime copies, rebuilds lesson/counting timings, and
refreshes the complete 106-lesson listening library without API calls.

- D: غین، رے، جیم.
- B: عین، بڑی یے / تکیے، تے / تتلی، the تتلی word lesson, تین تتلیاں، نیلا، پیر.
- ڑے was an optional comparison and retains its original recording.

The spoken content is the reviewed audio. Monday additionally has 180 ms of
trailing silence for a quiet playback ending. Native Urdu transcripts remain
in alignment metadata, alongside the actual synthesis spellings and original
source hashes. Alternate letter-name character positions are approximate;
word and counting onsets retain the available API timings scaled to measured
speech boundaries.

```powershell
node scripts/install-reviewed-urdu-audio.cjs
```

Backups and the installation report are retained in
`output/approved-urdu-pronunciations-2026-11-05/`. Exactly ten source WAVs and
their ten compressed copies changed; all other 478 source/copy files and
unrelated timing entries were verified unchanged. The existing audio,
counting, and compressed-asset suites passed all 27 tests.
