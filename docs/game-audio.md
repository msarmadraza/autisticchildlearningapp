# Recorded Urdu game audio

All five games use one consistent recorded teacher voice: Devi (`MF4J4IDTRo0AxOO4dpFR`) through ElevenLabs `eleven_v3`, Urdu language mode, `pcm_24000` converted to mono 24 kHz WAV, seed `9272026`, stability `0.5`, similarity `0.75`, and speed `0.9`.

The synthesis copy is written entirely in Urdu script. Ambiguous letter names and words include vowel marks, including `جِیم`, `عَیْن`, `غَیْن`, `طُوئے`, `سِین`, `شِین`, `بِلّی`, and `قَلَم`. Roman Urdu is retained only in alignment metadata for human review and is never sent as the spoken lesson.

The 82 recordings cover:

- Balloon Pop: every round prompt, every letter-object example, right/wrong feedback, letter mastery, and completion.
- Harf Dhundo: eight word prompts, eight precise letter hints, eight word celebrations, correction, and completion.
- Urdu Letter Match: Urdu directions, all fifteen letter-word hints, right/wrong feedback, stage completion, and final completion.
- Picture Pals: all four picture prompts, right/wrong feedback, and completion.
- Peekaboo Pairs: Urdu directions, three friend names, peek feedback, pair feedback, and completion.

`useRecordedGameAudio` reuses the app's single recorded-audio player. Every new cue cancels the pending start, pauses the current clip, replaces it, and increments a token, so fast taps and page changes cannot overlap voices. Navigation, backgrounding, and sound-off also stop playback.

Generate and rebuild:

```powershell
npm run audio:games:generate -- --api-key-stdin
npm run audio:games:build
```

The API key is accepted through standard input and is not written to the repository.

## Contextual generation

Each game group and the shared feedback group are generated as a continuous recording after a spoken Urdu introduction. The introduction is removed and all 82 prompts are split at measured quiet gaps. Spoken style tags are omitted; the scripts stay in native Urdu. Each clip includes transcript, local timing and generation metadata.

The shared engine is scripts/context-learn-audio.cjs; definitions are in scripts/feature-audio-groups.cjs. The normal generation entry point preserves --groups and --ids selection. Matching saved masters are reused. Use --split-only to recut offline. Source-map builders connect the WAV clips to the existing players and preloader without changing game rules.

The audio library and ZIP are in output/feature-v3-context/. Pronunciation of the new set has not been assessed by listening.
