# Wonderful me — body parts

Open Discover → Wonderful me. The actual landscape lesson displays a full-body boy on the left and eight touch cards in four columns and two rows on the right. A generated warm classroom background fills the screen. There is no heading, introductory text, footer, reward overlay, or extra navigation; the blue home button returns directly to the dashboard.

Cards show head (سر), eye (آنکھ), ear (کان), nose (ناک), mouth (منہ), hand (ہاتھ), leg (ٹانگ), and foot (پاؤں). The entire card is tappable, including its speaker icon. Selection adds a green border; press feedback respects the motion preference. Tapping speaks the Urdu name using an installed Urdu voice, and tapping the speaking card stops it. Rapid taps cancel stale requests. Audio stops when leaving, backgrounding, rotating to portrait, or changing sound preferences. Audio failures appear inside the selected card only. No non-Urdu voice is substituted.

Visiting all eight cards saves the existing lesson completion once. The app's existing landscape/rotation behavior and safe-area handling are retained.

Validation: TypeScript, 112 passing tests including small-screen geometry and all eight bundled assets, web export, browser inspection at desktop and 844×390, selected-card state and home navigation. This browser has no installed Urdu voice, so the unavailable-voice response was verified; spoken Urdu requires a compatible device voice.

Artwork: `assets/little-body/`; generation prompts in `prompts.md` and `background-prompt.md`. The standalone `preview.html` is an artwork preview; the working lesson lives in `components/LittleBodyActivity.tsx`.
