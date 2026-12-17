import type { Progress } from "../context/types";
import { localDay } from "./progress";

export const ANDROID_PACKAGE = "com.orbly.urduforkids";
export const PLAY_STORE_WEB_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
export const PLAY_STORE_APP_URL = `market://details?id=${ANDROID_PACKAGE}`;

// Play quietly quota-limits the in-app review flow: ask too often and the sheet
// simply never appears, burning the chance to be asked at all. So the automatic
// prompt is rationed — only after the child has actually finished things, at
// most twice for the lifetime of the install, and never twice in a month.
export const REVIEW_MIN_COMPLETIONS = 3;
export const REVIEW_MAX_PROMPTS = 2;
export const REVIEW_MIN_DAYS_BETWEEN = 30;

// Let the celebration land before anything asks the grown-up for a favour.
export const REVIEW_PROMPT_DELAY_MS = 2600;

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseDay(day: string): number | null {
  if (typeof day !== "string" || !DAY_PATTERN.test(day)) return null;
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  // The pattern accepts "2026-13-99", which Date silently rolls over into a
  // real day months later. Round-trip the parts so a corrupt stored day is
  // rejected outright instead of landing in the future and muting the prompt.
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date.getTime();
}

/** Whole days from `from` to `to`. Returns null if either day is unparseable. */
export function daysBetween(from: string, to: string): number | null {
  const start = parseDay(from);
  const end = parseDay(to);
  if (start === null || end === null) return null;
  return Math.round((end - start) / MS_PER_DAY);
}

/**
 * Whether the automatic in-app review prompt has earned the right to appear.
 * This gates our side only — Play applies its own quota on top and may show
 * nothing at all, which is expected and must never block the user.
 */
export function shouldRequestReview(
  progress: Progress,
  today: string = localDay(),
): boolean {
  if (progress.completed.length < REVIEW_MIN_COMPLETIONS) return false;
  if (progress.reviewPromptCount >= REVIEW_MAX_PROMPTS) return false;
  const last = progress.reviewPromptedDay;
  if (last) {
    const since = daysBetween(last, today);
    // An unreadable stored day is treated as "long ago" rather than blocking
    // the prompt forever. So is a day in the future: that means the device
    // clock moved backwards, and waiting it out could mute us for years.
    if (since !== null && since >= 0 && since < REVIEW_MIN_DAYS_BETWEEN) {
      return false;
    }
  }
  return true;
}

/** The progress patch to store once a prompt has actually been requested. */
export function markReviewPrompted(
  progress: Progress,
  today: string = localDay(),
): Pick<Progress, "reviewPromptCount" | "reviewPromptedDay"> {
  return {
    reviewPromptCount: progress.reviewPromptCount + 1,
    reviewPromptedDay: today,
  };
}
