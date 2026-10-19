# Compressed runtime audio

The app packages MP3 copies of its WAV masters. Originals remain in their existing asset folders for editing and regeneration. The compressed copies live under `assets/compressed-audio/`; static runtime registries reference those copies, so the masters are excluded from the app bundle.

- Speech: mono MP3, 64 kbps at the original 24 kHz sample rate.
- One-shot effects: mono MP3, 96 kbps.
- Dashboard music: stereo MP3, 128 kbps.
- The tiny repeating pencil effect stays WAV for its seamless loop. Existing poem MP3s are reused without another lossy conversion.

`npm run audio:compress` converts the active recordings and updates their registry paths. Run it again after regenerating master recordings or rebuilding audio source registries. Set `FFMPEG_PATH` to an FFmpeg executable with libmp3lame; on this workstation the script can also find the isolated tool installed under `output/audio-compression/tools/python/imageio_ffmpeg/binaries`. FFmpeg is a development tool and is not packaged in the app.

The script verifies decoded duration, waveform correlation, levels and clipping before installing references. It preserves the sample rate and LAME gapless metadata. A few MP3s may decode with up to 2 ms of trailing padding; duration checks ensure no audio is trimmed, and waveform correlation checks protect against a leading timing shift. Authored word and number highlight timestamps are unchanged. Small amounts of headroom are applied only when encoding would otherwise clip.

`data/runtime-audio-compression.json` records each master/copy hash, codec profile and verification metrics. Unchanged verified copies are reused. Tests ensure all master files match those hashes and active imports use the compressed copies. The UI, playback controller, volume settings and curriculum are unchanged.
