import { Linking } from "react-native";
import * as StoreReview from "expo-store-review";
import { PLAY_STORE_APP_URL, PLAY_STORE_WEB_URL } from "../data/app-review";

/**
 * Ask Play for the native in-app review sheet.
 *
 * Returns whether the request was actually handed to Play. Play may still show
 * nothing — quota is entirely its call and there is no callback telling us
 * either way — so a `true` here means "asked", never "the user saw a sheet".
 * Used only for the automatic prompt after a real success moment.
 */
export async function requestInAppReview(): Promise<boolean> {
  try {
    if (!(await StoreReview.isAvailableAsync())) return false;
    if (!(await StoreReview.hasAction())) return false;
    await StoreReview.requestReview();
    return true;
  } catch {
    // Never let a review prompt break the screen it fired from.
    return false;
  }
}

/**
 * Open the Play Store listing directly.
 *
 * This is what the dashboard's Rate button uses. Google's own guidance is not
 * to wire the in-app sheet to an explicit button: when quota suppresses it the
 * grown-up taps and nothing happens at all, which reads as a broken button.
 * Sending them to the listing always does something visible.
 */
export async function openStoreListing(): Promise<boolean> {
  for (const url of [PLAY_STORE_APP_URL, StoreReview.storeUrl(), PLAY_STORE_WEB_URL]) {
    if (!url) continue;
    try {
      if (await Linking.canOpenURL(url)) {
        await Linking.openURL(url);
        return true;
      }
    } catch {
      // Try the next candidate: market:// is absent on devices without the
      // Play app, and canOpenURL itself can throw on some OEM builds.
    }
  }
  return false;
}
