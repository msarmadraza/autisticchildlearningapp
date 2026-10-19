import { dashboardTokens } from "../theme/dashboard";

export const LEVEL_INCREMENT_PER_ACTIVITY = 0.05;

const LEVEL_LABELS = [
  "Little Learner",
  "Word Explorer",
  "Urdu Adventurer",
  "Story Star",
  "Urdu Champion",
] as const;

export type LevelStatus = {
  level: number;
  label: string;
  progress: number;
  percent: number;
};

export function getLevelStatus(completedCount: number): LevelStatus {
  const safeCount = Number.isFinite(completedCount)
    ? Math.max(0, Math.floor(completedCount))
    : 0;
  const activitiesPerLevel = Math.round(1 / LEVEL_INCREMENT_PER_ACTIVITY);
  const startingActivityCredit = Math.round(
    dashboardTokens.level.initialProgress * activitiesPerLevel,
  );
  const totalActivityCredit = startingActivityCredit + safeCount;
  const completedLevels = Math.floor(totalActivityCredit / activitiesPerLevel);
  const level = completedLevels + 1;
  const progress =
    (totalActivityCredit % activitiesPerLevel) / activitiesPerLevel;
  return {
    level,
    label: LEVEL_LABELS[Math.min(completedLevels, LEVEL_LABELS.length - 1)],
    progress,
    percent: Math.round(progress * 100),
  };
}
