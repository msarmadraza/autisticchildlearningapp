export type RouteName =
  | "home"
  | "learn"
  | "lesson"
  | "trace"
  | "games"
  | "game"
  | "balloonPop"
  | "jorTor"
  | "letterMatch"
  | "stories"
  | "story"
  | "speak"
  | "garden"
  | "profile"
  | "parents"
  | "celebration"
  | "sleep";
export type Route = { name: RouteName; params?: Record<string, any> };
export type Progress = {
  name: string;
  avatar: string;
  age: string;
  onboarded: boolean;
  stars: number;
  completed: string[];
  stickers: string[];
  sound: boolean;
  dashboardMusic: boolean;
  motion: boolean;
  dailyGoal: number;
  activeDates: string[];
  reviewPromptCount: number;
  reviewPromptedDay: string | null;
};
export type AppContextValue = {
  route: Route;
  routeRevision: number;
  navigate: (name: RouteName, params?: Record<string, any>) => void;
  back: () => void;
  progress: Progress;
  updateProgress: (patch: Partial<Progress>) => void;
  complete: (id: string, label: string, stars?: number) => void;
  resetProgress: () => void;
};
