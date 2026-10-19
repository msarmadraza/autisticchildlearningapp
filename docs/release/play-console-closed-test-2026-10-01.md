# Closed testing setup — 1 October 2026

- App: **Urdu for Kids: Learn & Trace**, package `com.orbly.urduforkids`, Play Console app ID `4976449901323096715`.
- Track: **Closed testing — Alpha**, track ID `4699811027543540505`.
- Release: **1.0.8 - Closed testing**, using the already uploaded version code **9 / 1.0.8** from Play's library. No new bundle was uploaded.
- Availability: all **178 country/region entries**, including rest of world, saved after the owner selected all available countries.
- Testers: existing email lists **sarmad** (2 accounts) and **Taskeen** (1 account), both saved after the owner's explicit selection. These list counts are not confirmed opt-ins and may include overlapping accounts.
- Feedback: `sarmadbizsolutions@gmail.com`.
- Tester opt-in link: https://play.google.com/apps/testing/com.orbly.urduforkids

## Declarations and checks

- The store listing, content rating, target audience (0–8), privacy policy, ads declaration, Data safety, health declaration and Education category were already saved in Publishing overview when this session began.
- The public privacy policy was verified at https://urduforkids.sarmadsolutions.com/privacy/.
- Google's quick checks identified an incomplete **Advertising ID** declaration. It was completed as **No** and saved.
- The packaged release manifest for version code 9 has no `com.google.android.gms.permission.AD_ID` permission. The app dependencies and release mapping contain no advertising ID integration.
- The local 1.0.8 AAB and its staged build output have identical SHA-256 hashes: `5FB6B6B55F88F5CFA51455CA5C5FBFE764D8AF7BA7DA7D6383C7A5481B3E117A`.
- Google then reported: **Your changes can now be sent for review.**

## Submission state

The owner approved submission, and all **15 changes were submitted** on 1 October 2026. Google's final quick checks completed, and Publishing overview confirms: **Your changes are now in review.** Managed publishing is off; approved changes will be published to the closed testing track automatically.

## Remaining production requirement

The dashboard showed **0 opted-in testers** before this setup. Production access requires at least **12 testers opted in continuously for 14 days**. Selecting email lists does not itself start the 14-day period. Add enough distinct Google accounts, and have the testers join through the opt-in link once the test is approved and available.

## Evidence

- `artifacts/play-console/closed-test-release-saved.jpg`
- `artifacts/play-console/advertising-id-saved.jpg`
- `artifacts/play-console/closed-test-testers-saved.jpg`
- `artifacts/play-console/send-review-confirmation.jpg`
- `artifacts/play-console/closed-test-submitted.jpg`
