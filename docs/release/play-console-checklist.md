# Play Console submission checklist — version 1.0.3

## Play Console state found on 30 September 2026

- Orbly Studios now shows one draft app, **Urdu for Kids: Learn & Trace**, bound to the chosen package `com.orbly.urduforkids` (Play Console app ID `4972848427332984742`).
- Play Console has already used version code 3 for this app. The next upload must use the freshly signed code-4 AAB; the old `com.orblystudios.urduforkids` draft is not the upload target.
- The account shows a dormant-account warning with action due **31 October 2026**. Google asks for verified contact details and an app publication; the contact email and phone appear verified in the account details.
- The dashboard says production access requires a closed test with at least **12 testers opted in continuously for 14 days**.

## Before opening production

- Confirm that the public support email `sarmadbizsolutions@gmail.com` is the address you want to use for this app.
- Host `privacy-policy.html` on a public, active, non-geofenced URL. Do not use a PDF and do not require login.
- Add the same support email to the Play listing.
- Upload the `com.orbly.urduforkids` version-code-4 AAB to an Internal testing release first.
- Enrol in Play App Signing and retain the private upload-key backup securely.
- Install the Play-generated test build on at least one low-end phone, one modern phone and, if supported, a tablet. Test fresh install, upgrade, portrait/landscape changes, audio, tracing, games, sharing, reset and offline launch.

## App content declarations

Use these as reviewed answers for this exact binary; re-check them whenever code or SDKs change.

### Privacy policy

- Supply the hosted public URL.
- The same core policy is available inside Parent Corner.

### Ads

- For version 1.0.3, answer **No** to “Does your app contain ads?” because this binary contains no advertising SDK or ad placement.
- This is a Play Console declaration about the uploaded binary, not a permanent product promise. If monetization is added later, update the declaration, policy and Data safety form before rollout and use only SDKs/configuration allowed for child-directed apps.

### App access

- All functionality is available without login.
- Paste the review instructions from `play-store-listing.md`.

### Target audience and content

- Select **Ages 5 and under**.
- Also select **Ages 6–8** only if the product is genuinely designed and marketed for six-year-olds as stated in the app materials.
- Declare that the app appeals to children and complete the Families section.

### Content rating

- Complete IARC truthfully as an educational app.
- Based on the reviewed content: no realistic violence, sexual content, gambling, controlled substances, profanity, user-generated content, social interaction, unrestricted web access or location sharing.
- Google/IARC, not this document, determines the final rating.

### Data safety — reviewed current-build answers

- Does the app collect or share required user data types off-device? **No**.
- Account creation: **No**.
- Data deletion request mechanism: explain that all saved information is local and can be removed using **Parent Corner → Reset progress on this device**, by clearing app storage, or by uninstalling.
- Data encrypted in transit: no learning/profile data is transmitted; answer the form according to the choices Play Console presents for a no-collection app.
- Independently audit any SDK added after this review; its behavior must be included even if Orbly Studios never sees the data.

### Government, financial, health and other special declarations

- Not a government app.
- Not a financial-features app.
- Not a health app or medical device.
- No news content.
- No user-generated content or social features.

## Store presence

- Proposed Play app name: `Urdu for Kids: Learn & Trace` (28/30 characters). The previous draft already uses this name, so confirm the duplicate draft will not confuse account management.
- Category: Education
- Upload the new 512 × 512, 32-bit sRGB PNG icon from `outputs/urdu-learning-for-kids-1.0.3/store-icon-bhalu-v3-512x512.png` (outside the repository). The app source and native launcher resources use `assets/art/app-icon-bhalu-v3.png`.
- Add a 1024 × 500 JPEG or 24-bit PNG feature graphic without transparency.
- Add at least two accurate phone screenshots. Recommended set: onboarding, dashboard, tracing, words, games, story and Parent Corner.
- The supplied `store-screenshots` are fresh browser renders of the current React Native UI at Pixel 8 dimensions. Replace them with native Android captures after the Internal testing build if any layout or rendering differs.
- Do not add device frames, rankings, pricing claims or functionality that the uploaded build does not contain.
- Localize screenshots separately if they contain substantial language-specific text.

## Release setup

- Package: `com.orbly.urduforkids`
- Version: `1.0.3`
- Version code: `4`
- The version-code-3 AAB has already been used in Play Console. Upload only the freshly signed version-code-4 AAB, which includes the new icon.
- Minimum Android: API 24
- Target Android: API 36
- Use staged rollout only after Internal and Closed testing pass.
- Review Play's pre-launch report for crashes, accessibility, security and layout warnings.

## Future monetization change gate

Before adding monetization to a child-directed release:

- review the current Google Play Families rules and current Families Self-Certified Ads SDK list;
- use child-directed treatment and content-rating limits for every request as required;
- do not use interest-based advertising, remarketing or prohibited identifiers for children;
- keep placements clearly distinguishable from content and resistant to accidental taps;
- update the Play ads declaration, Data safety answers, privacy policy and in-app disclosures before publication; and
- repeat dependency, permission, network and device testing on the exact release binary.
