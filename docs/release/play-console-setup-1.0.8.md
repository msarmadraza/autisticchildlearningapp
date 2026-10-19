# Play Console setup handoff — 1 October 2026

## App and release being checked

- Play Console app: **Urdu for Kids: Learn & Trace**, package `com.orbly.urduforkids`, app ID `4976449901323096715`.
- Current Android source: version **1.0.8**, version code **9** (`app.json` and `android/app/build.gradle`). Play Console's releases overview confirms version code **9 / 1.0.8** is active in internal testing and available to internal testers.
- Dashboard after this session: **7 of 11** setup tasks complete. Sign-in details, Ads, Content rating, Government apps, Financial features, Health, and Category/contact are complete. The remaining tasks are Privacy policy, Target audience, Data safety, and Store listing.
- Data safety has a saved **draft** answer of no required user data collected or shared. Play blocks submission until Target audience and Privacy policy are complete.
- Store settings: **App → Education** is saved, with **Early childhood education** and **Language education** tags. `sarmadbizsolutions@gmail.com` is published as the store contact email.
- Content rating: IARC questionnaire completed on 1 October 2026 with the owner's authorization to accept its Terms. Current ratings are **Everyone (ESRB)**, **PEGI 3**, **All ages** in Brazil and Germany, and **3+** in most other regions. This is saved as a pending review item.
- Ads: the prior declaration was unexpectedly **Yes**. It was corrected to **No** after checking the current app source and dependencies for ad SDKs and placements. This correction is saved as a pending review item.
- Target audience: ages **5 and under** and **6–8** selected; the owner authorized the child-law certification and it was checked. The form did not advance beyond App details after the ads correction, so this declaration is not yet saved. Retry after the privacy-policy URL is in place or after Play updates its pending ads state.
- Default store listing: app name, short description, and full description are saved as a draft. The user is preparing the icon, feature graphic, and screenshots in Canva.
- Account-level warning: **Dormant account: Developer account is not in use**, action by **31 October 2026**. Google asks for verified email/phone and a published app or app update. The account's contact email, phone, and public developer email are already marked **verified** in Play Console; the publication requirement remains. Internal testing version 9 is active, but the warning is still shown.

## Answers supported by the current source

| Play Console task | Answer / action |
| --- | --- |
| Privacy policy | Host `docs/release/privacy-policy.html` on a public HTTPS page, then enter its URL. The current in-app Parent Corner contains a policy summary; verify Play accepts it as the required in-app policy access. |
| Sign-in details | Already complete. No account or login is required. Child-facing content is available after optional onboarding. Parent Corner has an on-screen arithmetic gate. |
| Ads | Corrected from **Yes** to **No** and saved. No ad SDK or ad placement is present. Send the pending change for review when the setup is ready. |
| Content rating | Completed with **All other app types**, IARC contact email `sarmadbizsolutions@gmail.com`, and the owner's approval to accept IARC Terms. The current calculated ESRB rating is **Everyone**, allowing child age groups to be selected. Send the pending change for review when setup is ready. |
| Target audience | Select **Aged 5 and under** and **6–8**: the app's onboarding age choices are 2–3, 3–4, and 5–6 years. The owner approved the child-law certification. The form currently fails to advance past App details, without displaying a validation error; retry after the privacy policy is entered. |
| Data safety | Current source stores nickname, age range, avatar, progress, rewards and settings locally through AsyncStorage. No account, analytics, ad SDK or remote app API is configured. The optional Parent Corner system share sheet is parent-initiated and excludes the nickname. The saved draft says **No** to required data collected or shared. Confirm against the exact uploaded AAB and all SDK behavior. |
| Government apps | **No** — saved. |
| Financial features | **My app doesn't provide any financial features** — saved. |
| Health | **My app does not have any health features** — saved. |
| Category and contact | **App → Education** and tags **Early childhood education** / **Language education** are saved. Public support email `sarmadbizsolutions@gmail.com` is published. |
| Store listing | App name `Urdu for Kids: Learn & Trace`, short description, and full description from `docs/release/play-store-listing.md` are saved as a draft. Add the user's Canva icon, feature graphic, and 2–8 phone screenshots. |

## Store assets and constraints

- The user chose to use graphics being made in Canva. Do not upload the prepared repository icon or feature graphic.
- Canva export requirements: icon **512 × 512** PNG or JPEG, feature graphic **1024 × 500** PNG or JPEG, each within Play Console's file-size limit.
- The three existing `pixel-8-412x915.png` captures show current UI, but their **412 × 915** ratio does not match the Console's stated 16:9 or 9:16 phone-screenshot requirement. Capture new, genuine app screenshots at a supported ratio before upload. Play requests at least two phone screenshots; four at 1080 px or more per side are recommended for promotion eligibility.
- The live default listing has saved short and full descriptions but lacks an attached icon, feature graphic, and phone screenshots. The temporary package-name label persists until setup and review are complete.

## Blocking order

1. Finish the store listing with the user's Canva icon, feature graphic, and phone screenshots.
2. At the owner's requested final stage, publish the privacy policy and enter its public URL.
3. Retry the Target audience form. Select ages **5 and under** and **6–8**, check the already-authorized child-law certification, and finish any remaining Families questions. The form currently stalls at App details without an error; the missing privacy-policy URL or pending ads correction may be involved.
4. Submit the saved Data safety draft after Target audience and Privacy policy are complete.
5. Review **Publishing overview** and send the completed changes for Google review. The Console still requires a closed test with at least 12 testers opted in continuously for 14 days before production access.

Sources: [Play target audience guidance](https://support.google.com/googleplay/android-developer/answer/9867159), [Data safety definitions](https://support.google.com/googleplay/android-developer/answer/10787469), [App content setup](https://support.google.com/googleplay/android-developer/answer/9859455), [store listing requirements](https://support.google.com/googleplay/android-developer/answer/9859152).
