import type { Progress } from "../context/types";

export const initialProgress: Progress = {
  name: "Little Explorer",
  avatar: "bear",
  age: "3–4",
  onboarded: false,
  stars: 0,
  completed: [],
  stickers: [],
  sound: true,
  dashboardMusic: true,
  motion: true,
  dailyGoal: 5,
  activeDates: [],
  reviewPromptCount: 0,
  reviewPromptedDay: null,
};
export const stickerOrder = [
  "flower",
  "butterfly",
  "sun",
  "bird",
  "rainbow",
  "tree",
  "bee",
  "mushroom",
  "star",
  "bear",
];
export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function finishActivity(
  progress: Progress,
  id: string,
  stars = 3,
): Progress {
  const fresh = !progress.completed.includes(id);
  const day = localDay();
  const sticker = stickerOrder[progress.completed.length % stickerOrder.length];
  return {
    ...progress,
    stars:
      progress.stars +
      (fresh && Number.isFinite(stars) ? Math.max(0, stars) : 0),
    completed: fresh ? [...progress.completed, id] : progress.completed,
    stickers:
      fresh && !progress.stickers.includes(sticker)
        ? [...progress.stickers, sticker]
        : progress.stickers,
    activeDates: progress.activeDates.includes(day)
      ? progress.activeDates
      : [...progress.activeDates, day],
  };
}
export function restoreProgress(value: unknown): Progress {
  if (!value || typeof value !== "object") return { ...initialProgress };
  const p = value as Partial<Progress>;
  return {
    ...initialProgress,
    name:
      typeof p.name === "string" && p.name.trim()
        ? p.name.slice(0, 24)
        : initialProgress.name,
    avatar: typeof p.avatar === "string" ? p.avatar : "bear",
    age: typeof p.age === "string" ? p.age : "3–4",
    onboarded: p.onboarded === true,
    stars:
      typeof p.stars === "number" && Number.isFinite(p.stars)
        ? Math.max(0, p.stars)
        : 0,
    completed: Array.isArray(p.completed)
      ? [...new Set(p.completed.filter((x) => typeof x === "string"))]
      : [],
    stickers: Array.isArray(p.stickers)
      ? [...new Set(p.stickers.filter((x) => stickerOrder.includes(x)))]
      : [],
    sound: p.sound !== false,
    dashboardMusic: p.dashboardMusic !== false,
    motion: p.motion !== false,
    dailyGoal: [3, 5, 10].includes(p.dailyGoal!) ? p.dailyGoal! : 5,
    activeDates: Array.isArray(p.activeDates)
      ? [
          ...new Set(
            p.activeDates.filter((x) => {
              if (typeof x !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x))
                return false;
              const [y, m, d] = x.split("-").map(Number);
              return localDay(new Date(y, m - 1, d, 12)) === x;
            }),
          ),
        ]
      : [],
    reviewPromptCount:
      typeof p.reviewPromptCount === "number" &&
      Number.isFinite(p.reviewPromptCount)
        ? Math.max(0, Math.floor(p.reviewPromptCount))
        : 0,
    reviewPromptedDay:
      typeof p.reviewPromptedDay === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(p.reviewPromptedDay)
        ? p.reviewPromptedDay
        : null,
  };
}
