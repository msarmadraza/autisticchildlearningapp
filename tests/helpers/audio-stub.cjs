// UI/storage fixtures do not create native audio resources. Playback behavior
// is exercised separately against the real audio controller.
module.exports = { playAudioSafely: player => player.play(), appAudio: {
  play() {}, stop() {}, unlock() {}, narration() {}, leaveRoute() {},
  setEnabled() {}, setForeground() {}, setDashboard() {},
} };
