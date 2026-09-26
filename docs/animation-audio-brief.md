# Bhalu animation and audio production brief

This is the production handoff for **Urdu learning for kids**. Bhalu (بھالو) is the friendly golden bear in your supplied character reference: golden fur, a small forehead tuft, rounded ears, cream muzzle, large brown eyes, turquoise hoodie, royal-blue denim overalls and two gold buttons. Keep those features and proportions identical in every delivery.

The current frontend already uses six generated still emotion variants, gentle mascot movement, press feedback, animated speech bubbles, local progress, a sticker garden and a celebration screen. There are **no character videos, recorded voices, speech recognition or audio playback in this prototype**. The speech bubbles are visual captions. The recordings below will make the icon-led experience independently understandable to children who cannot read. The frontend remains usable with a parent reading along until then.

## 1. Deliver the six essential character animations first

Render Bhalu as the same soft, tactile 3D character as the reference. Use a fixed camera at the child’s eye level, a three-quarter body pose where appropriate, warm light from top-left, soft contact shadows, and no text baked into the frame. Keep both hands and feet inside the safe area at all times. His personality is playful, patient and reassuring; an incorrect answer is an invitation to try together.

| File stem | Loop / duration | Performance | Where it goes |
|---|---|---|---|
| `bhalu_happy_idle` | Seamless 4 seconds | A tiny body sway, natural blinking, soft smile; one small wave at the start. Feet remain grounded. | Home, onboarding welcome, lesson cards, profile, garden |
| `bhalu_gentle_encourage` | 2.8-second one-shot + 4-second idle | Open palms, small nod, warm smile. Lean slightly toward the child, then return to neutral. Never shake the head or look disappointed. | A different game answer, a trace retry, parent welcome, bedtime hug |
| `bhalu_curious_point` | 3-second one-shot + 4-second idle | Look at the target, tilt head, point gently with an open paw; settle into an expectant smile. Supply point-left, point-right and point-down versions. | Onboarding choices, lesson prompt, tracing start point, sticker placement |
| `bhalu_sleepy_idle` | Seamless 6 seconds | Slow breathing, a small yawn, eyelids soften, tiny cuddle with own paws. Remain visibly peaceful. | Cosy break screen; gentle session reminder |
| `bhalu_celebrate_jump` | 3.2-second one-shot + 3-second happy hold | Anticipation crouch for 0.25 seconds, small jump with both paws up, soft landing, happy high five toward camera. Confetti on a separate layer. | Completing an activity and earning a garden friend |
| `bhalu_thinking` | Seamless 3.5 seconds | Paw at chin, glance upward, small ear movement, thoughtful smile. No frantic pacing or ticking clocks. | Restoring progress, loading font/art, brief pending interactions |

For each emotion, also deliver a 0.35–0.6-second neutral-to-emotion transition, a 0.35–0.6-second return to neutral, and a transparent still at the first and final frame. Matching entry/exit frames prevent a visible character jump when the app changes state. The idle loop must have identical first and last pose and continuous breathing velocity.

**Technical master:** 1024 × 1024 square canvas, 30 fps, 15% transparent safe margin, character feet at a consistent baseline near 88% frame height. Deliver an RGBA PNG frame sequence or ProRes 4444 master with alpha, plus a contact sheet. Keep all six renders on exactly the same camera, lighting and character scale.

**Mobile derivatives:** Supply 512 × 512 and 768 × 768 versions, a transparent WebM alpha preview where supported, and H.264 MP4 previews composited on the cream background `#FFFCF5`. Transparent video support differs by platform, so the app should use the existing still as its universal fallback. Do not assume an MP4 can contain working transparency. A runtime that supports alpha animation will be selected at integration time; the source frames preserve that choice.

**Current integration point:** `components/Mascot.tsx` accepts `happy`, `gentle`, `curious`, `sleepy`, `celebrating`, and `thinking`. Map those values to the matching file stem. Existing `progress.motion` is the parent’s reduced-motion preference. With motion off, use the stable final still and retain all captions and visible feedback.

## 2. Short extra moments that make the app feel alive

| File stem | Length | Action and exact trigger |
|---|---|---|
| `bhalu_hello_wave` | 2.4 seconds | First welcome: look at camera, smile, wave once, open paw inviting the child to join. Play once on entry. |
| `bhalu_high_five` | 1.8 seconds | When the child taps Bhalu or a celebration: lift paw toward screen with a soft squash at the end, then smile. |
| `bhalu_trace_guide` | 2.5 seconds | Trace screen instruction: point to a glowing start dot, follow a short invisible stroke with the paw, nod. Keep letter art separate so it can change. |
| `bhalu_listen_together` | 3-second loop | Speak practice: tilt head, open palm beside ear, calm breathing. This is a listening invitation, not evidence that the microphone is recording. |
| `bhalu_garden_water` | 4 seconds | A newly placed sticker: Bhalu tips his turquoise watering can; 3–4 drops fall; a flower gently grows. Render water and flower separately. |
| `bhalu_goodnight_hug` | 3 seconds | Goodnight hug tap: open arms, lean toward camera, gently close arms as if hugging, return to cosy smile. |
| `bhalu_read_page` | 2 seconds | Story page next: glance at an open rounded book, turn one page, look back to the child. |
| `reward_sticker_pop` | 1 second | A new garden sticker scales from 85% to 105% to 100%, with 3 softly fading sparkles. No full-screen flashes. |
| `reward_confetti` | 2 seconds | Mint, soft yellow, peach and lavender paper drifts down, clears completely. Transparent overlay, no white rectangle. |

Target 1–3 MB per compressed short clip where the visual quality allows it. Never loop a celebration indefinitely. All important taps remain responsive while a clip plays. A new action may interrupt an idle, but not leave an invisible overlay intercepting touches.

## 3. Optional scenery and story videos

These are a second priority after the six emotions and voice pack. The current still backgrounds already work well as fallbacks.

1. **Home meadow ambient** — 8-second seamless landscape loop matching `assets/art/meadow.png`. One cloud drifts slowly, leaves move subtly, 1 butterfly crosses the far background. Keep the central title/button region quiet. Supply layers for sky, hills, foreground plants and butterfly if possible.
2. **A little seed** — four separate 5–7-second garden clips corresponding to `data/stories.ts`, story ID `little-seed`: finding a seed; tucking it into soil; gently watering; a flower opening. Match `assets/art/story-garden.png`. Include Bhalu, the same blue bird and the same flower design throughout. Each clip should pause on a clear scene suitable for reading. The child chooses when to turn the page.
3. **A rainbow kind of day** — four 5-second clips: red apple, moving green leaves, blue sky and butterfly, yellow flower. Show the target object clearly with no competing moving objects. ID `garden-colors`.
4. **Twinkle with me** — four 5-second loops: a twinkling star, a wide sky, a calm crescent moon, sleepy Bhalu. No rapid star flashing; use a slow brightness change. ID `little-star`.
5. **Garden postcard** — optional 6–8-second vertical 1080 × 1920 export composition. Show the child’s *actual* arranged stickers, Bhalu waving, and the words “A little learning, a lot of joy.” The app should render real progress into the composition. Do not pre-render a child name, invented milestone or app-store claim. Sharing must remain behind the grown-up gate and start only after a parent taps Share. Current sharing is text, not video capture.

## 4. Voice direction and recording specification

Use one warm, playful Pakistani Urdu speaker as Bhalu. A friendly young-adult voice with a light character quality is clearer than an exaggerated baby voice or extreme pitch shifting. Smile while speaking; speak a little slower than normal conversation, with natural short pauses. Keep consonants clear, and allow time for the child to repeat. Record a neutral instructional take and one slightly more delighted take for praise. Avoid shouting, pressure, or disappointment.

Deliver clean, dry, mono WAV masters at 48 kHz / 24-bit and AAC or MP3 runtime derivatives. Leave approximately 100 ms before and 200 ms after each line. Keep a consistent perceived volume, no clipped peaks, and supply music/sound effects separately. Do not add reverb or a continuous music bed to the voice file. Provide a CSV manifest with columns `id,filename,urdu,roman_urdu,english,duration_ms,emotion`. A native Urdu educator should review pronunciation and the final lesson script before public release.

Record Urdu as the default. The Roman Urdu below is a production pronunciation guide; it is not a replacement for the Urdu recording. English files are optional separate takes for parent-assisted bilingual mode.

| ID / filename | Urdu line | Roman Urdu | English meaning / delivery |
|---|---|---|---|
| `welcome_hello_ur.wav` | السلام علیکم! میں بھالو ہوں۔ | Assalaam-o-alaikum! Main Bhalu hoon. | Hello! I’m Bhalu. Bright, friendly, 3 seconds. |
| `welcome_play_ur.wav` | آؤ، مل کر کھیلیں! | Aao, mil kar khelein! | Come, let’s play together! Inviting, 2 seconds. |
| `nav_learn_ur.wav` | آؤ، کچھ نیا سیکھیں! | Aao, kuch naya seekhein! | Let’s learn something new. |
| `nav_trace_ur.wav` | میرے ساتھ لکیر بناؤ۔ | Mere saath lakeer banao. | Make a line with me. Gentle demonstration. |
| `nav_games_ur.wav` | آؤ، ایک کھیل کھیلیں! | Aao, aik khel khelein! | Let’s play a game. |
| `nav_stories_ur.wav` | آؤ، کہانی سنیں! | Aao, kahani sunein! | Let’s listen to a story. Use only once narration exists. |
| `nav_garden_ur.wav` | دیکھو، ہمارا پیارا باغ! | Dekho, hamaara pyara baagh! | Look, our lovely garden! |
| `prompt_picture_ur.wav` | تصویر پر انگلی رکھو۔ | Tasveer par ungli rakho. | Touch the picture. Calm, clear. |
| `prompt_listen_ur.wav` | پہلے سنو، پھر میرے ساتھ بولو۔ | Pehle suno, phir mere saath bolo. | Listen, then say it with me. Leave an open pause. |
| `prompt_trace_ur.wav` | چمکتے نقطے سے شروع کرو۔ | Chamakte nuqtay se shuru karo. | Start at the glowing dot. |
| `prompt_match_ur.wav` | یہ تصویر ڈھونڈو۔ | Yeh tasveer dhoondo. | Find this picture. Pair with the target word file. |
| `prompt_choose_ur.wav` | تمہیں کون سا پسند ہے؟ | Tumhein kaun sa pasand hai? | Which one do you like? Curious. |
| `praise_01_ur.wav` | شاباش! تم نے کر دکھایا! | Shabaash! Tum ne kar dikhaya! | Well done! You did it! Delighted, not loud. |
| `praise_02_ur.wav` | واہ! کتنا پیارا! | Waah! Kitna pyara! | Wow, how lovely! |
| `praise_03_ur.wav` | مجھے تمہارے ساتھ سیکھنا اچھا لگتا ہے۔ | Mujhe tumhaare saath seekhna achha lagta hai. | I love learning with you. Warm, slower. |
| `retry_01_ur.wav` | آؤ، ایک بار پھر کوشش کریں۔ | Aao, aik baar phir koshish karein. | Let’s try one more time. Same warmth as praise. |
| `retry_02_ur.wav` | میں تمہارے ساتھ ہوں۔ | Main tumhaare saath hoon. | I’m right here with you. |
| `garden_pick_ur.wav` | ایک دوست چنو، پھر باغ میں رکھو۔ | Aik dost chuno, phir baagh mein rakho. | Pick a friend, then place it in the garden. |
| `garden_unlock_ur.wav` | ایک نئی مہم، ایک نیا دوست! | Aik nayi muhim, aik naya dost! | A new adventure, a new friend! |
| `garden_place_ur.wav` | واہ! ہمارا باغ کتنا پیارا ہے! | Waah! Hamaara baagh kitna pyara hai! | Our garden is so lovely! |
| `reward_surprise_ur.wav` | تمہارے لیے ایک پیارا سا تحفہ! | Tumhaare liye aik pyara sa tohfa! | A lovely little surprise for you. |
| `story_next_ur.wav` | آگے کیا ہوا؟ | Aagay kya hua? | What happened next? Curious whisper, still clear. |
| `story_finish_ur.wav` | کہانی کیسی لگی؟ | Kahani kaisi lagi? | Did you like the story? Unhurried. |
| `break_invite_ur.wav` | آؤ، تھوڑا آرام کریں۔ | Aao, thora aaraam karein. | Let’s have a little rest. |
| `breathe_in_ur.wav` | پھول کی خوشبو لو۔ | Phool ki khushboo lo. | Smell a flower. Gentle three-second pacing. |
| `breathe_out_ur.wav` | آہستہ سے پھونک مارو۔ | Aahista se phoonk maaro. | Blow out softly. Gentle three-second pacing. |
| `goodnight_ur.wav` | پیاری سی جھپی! پھر ملیں گے۔ | Pyari si jhappi! Phir milein ge. | A lovely little hug! See you again. |

### Lesson and story recording batches

Use `data/learning.ts` as the source for the actual shipped content. Record one file for each item, rather than one long category recording. Suggested IDs: `learn_<category-id>_<zero-padded-item-index>_ur.wav`, e.g. `learn_animals_01_ur.wav`. Say the Urdu word, pause for about 0.7 seconds, repeat once naturally. For alphabets, add separate files saying the correct letter name and a separate example phrase such as “الف سے انڈا”. Never confuse a letter’s name with its sound.

Record each story page exactly as the `urdu` text in `data/stories.ts`, with a 0.5-second pause before the final word where appropriate. Name files `story_<story-id>_p01_ur.wav` through `p04`. Also record the page’s `wordUrdu` as `story_<story-id>_p01_word_ur.wav`. This gives 12 page narrations and 12 discoverable-word clips. The little-star rhyme is original app text, so record its four lines with a gentle common melody or a rhythmic speaking voice; deliver spoken and sung takes separately.

## 5. Sound effects

| File | Length | Character / use |
|---|---|---|
| `ui_tap_soft.wav` | 60–100 ms | Soft felt/wood pop on a child’s tap; no sharp click. |
| `ui_card_open.wav` | 160–250 ms | Gentle rising bubble as a card opens. |
| `answer_correct.wav` | 450–650 ms | Two warm marimba notes; quiet enough that praise remains clear. |
| `answer_retry.wav` | 150–250 ms | A neutral soft bubble, never a buzzer or falling failure tone. |
| `trace_sparkle.wav` | 250–400 ms | Tiny bell for a completed stroke; do not loop while dragging. |
| `sticker_place.wav` | 150–250 ms | Soft “plop” with a leafy rustle. |
| `reward_bloom.wav` | 1.1 seconds | A short three-note flourish, one sparkle tail. |
| `story_page.wav` | 200–350 ms | Soft paper page turn. |
| `garden_ambient.wav` | 20–30-second seamless loop | Very quiet breeze and sparse birds, optional and off during narration. |
| `sleep_ambient.wav` | 20–30-second seamless loop | Gentle airy chimes, no rhythmic ticking, optional. |

## 6. Integration behavior

- Store media locally under `assets/audio/` and `assets/video/`; add a manifest mapping screen/action IDs to assets. This preserves the app’s offline design and Expo managed workflow.
- Use a supported Expo audio/video module at integration time. The current app has no playback dependency or invented playback state.
- When a child enters a new screen, speak one short instruction and highlight the matching picture/icon. Tapping Bhalu or the replay control repeats that line. Stop the previous voice before starting a new one; fast taps must not create an overlapping chorus.
- Keep visual captions in sync with real audio when supplied. Use completion callbacks, not a guessed timeout, for the speaking state. Leave captions available when voice is muted.
- Honor `progress.sound` for voice and effects, and `progress.motion` for animation. Stop playback when the app backgrounds or the user leaves the screen. A cosy break should not automatically resume loud background audio.
- Repeating an activity may replay praise but must not fabricate newly earned stars. `screens/CelebrationScreen.tsx` already distinguishes new rewards from replays.
- The speak screen currently uses pretend microphone UI without recording or scoring. Adding a voice clip for “say it with me” still does not add recognition. Real microphone permission/recording would be a separate implementation decision.
- Test the supplied pack on a real small phone in Expo Go: sentence audibility, first-tap response, rapid-tap interruption, silent mode, reduced motion, background/foreground, and captions after replay. Check lip-sync after encoding, not just in the render master.

## Recommended delivery order

1. Six core emotion animations with still fallbacks, plus the welcome, prompt, praise, retry and navigation voice lines.
2. Individual curriculum words and the 12 story-page narrations.
3. High-five, garden watering, goodnight hug, sticker/reward effects.
4. Story video scenes, ambient scenery and optional shareable garden video composition.

The first two batches are the biggest improvement for children who cannot read. The later batches deepen the character connection without changing the app’s completed frontend flows.
