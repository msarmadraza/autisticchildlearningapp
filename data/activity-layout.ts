import type { RouteName } from "../context/types";

export function isLandscapeActivity(route: RouteName): boolean {
  return (
    route === "trace" ||
    route === "lesson" ||
    route === "balloonPop" ||
    route === "jorTor" ||
    route === "letterMatch"
  );
}

export function activitySizes(width: number, height: number) {
  return {
    canvas: Math.max(1, Math.min(height - 24, width - 208, 680)),
    picture: Math.max(48, Math.min(height - 110, (width - 180) * 0.42, 330)),
    choice: Math.max(48, Math.min((width - 350) / 3, height * 0.34, 160)),
    compact: height < 460,
  };
}
