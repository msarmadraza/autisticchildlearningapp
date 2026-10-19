# Trace & Write teacher audio

Trace & Write uses the ElevenLabs Devi voice (`MF4J4IDTRo0AxOO4dpFR`) with
the `eleven_v3` model, native Urdu scripts, deterministic seeds, and uniform voice
settings. Each tracing letter has a pronunciation and start prompt. Shared coach
recordings cover a completed step, a gentle retry, the animated demonstration,
first-time completion, and replay completion.

The reviewed Arabic-origin names use explicit Urdu vowel marks and a fully
Urdu, child-directed prompt to prevent the multilingual model from drifting
into English-like pronunciation.

Only one persistent player is used. A new prompt always pauses and replaces the
current prompt, and leaving the activity stops it.

## Regeneration

Provide the API key only through the environment or a secure standard-input
prompt. Never commit it.

```powershell
$env:ELEVENLABS_API_KEY = Read-Host "ElevenLabs API key"
npm run audio:trace:generate
npm run audio:trace:build
```

Generate a subset with `--groups=letters,coach` or `--ids=alif,watch`.

## Contextual generation

All 32 letter introductions and five coach cues use the approved female voice and introduction-first method. Four continuous masters contain eight letter lessons each; a fifth master contains the coach prompts. A spoken Urdu introduction precedes each master and is removed before splitting the individual clips at quiet gaps. Reviewed native phonetic spellings are retained.

Voice settings match Learn: Devi, eleven_v3, Urdu, seed 9272026, stability 0.5, similarity 0.75 and speed 0.9. Clips are mono 24 kHz WAV with transcript, local timing and generation metadata. Matching masters are reused; --split-only recuts saved audio without API charges.

Definitions are in scripts/feature-audio-groups.cjs; the source-map builder installs the clips through the existing tracing player. The audio library and ZIP are in output/feature-v3-context/. Pronunciation of the new set has not been assessed by listening.
