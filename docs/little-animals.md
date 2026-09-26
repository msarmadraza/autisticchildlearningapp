# Animal friends

Open Discover → Animal friends. The existing landscape activity shell displays the new page on web, Android, and iOS.

Nine original illustrations: طوطا (parrot), مور (peacock), بطخ (duck), چڑیا (sparrow), ہاتھی (elephant), خرگوش (rabbit), بلی (cat), شیر (lion), and بکری (goat). Artwork and the quiet meadow background are bundled in `assets/little-animals/`; exact built-in imagegen prompts are in that directory's `prompts.md`.

The main white card has only the picture and Urdu name. White menu cards stand directly on the background, with a green outline for the selected picture. All nine stay visible in a compact right-side grid. There is no speech bubble, main-image arrow, star/gift bar, or background text. Bhalu appears at the left on wider screens. The home button returns to the dashboard.

Tap any card to select it. اگلا advances and wraps to the first picture. سنیں uses an installed Urdu speech voice, respects the sound preference, and becomes a stop button while speaking. If no Urdu voice is installed, an Urdu status message explains that it is unavailable. No English voice is substituted. Audio stops on selection, sound changes, backgrounding, and unmount. Animation respects the motion setting.

Visiting every picture saves the existing lesson completion once, without opening a reward overlay or adding reward UI to this page. Replays do not increase saved rewards.

Validation: TypeScript, automated layout and wraparound tests, existing regression suite, and web export. Real device Urdu voice quality still depends on the installed speech engine.
