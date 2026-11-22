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

const launchLogoRatio = 1448 / 1086;
const launchMascotRatio = 1145 / 1374;

/** Size the existing splash illustrations without colliding in adaptive windows. */
export function adaptiveLaunchLayout(width: number, height: number) {
  const edge = Math.max(8, Math.min(28, Math.floor(width * 0.045)));
  const gap = Math.max(6, Math.min(20, Math.floor(height * 0.018)));
  const trackHeight = Math.max(14, Math.min(28, Math.floor(Math.min(width, height) * 0.04)));
  // Include the white track shell and the loading label below it.
  const loaderHeight = trackHeight + 42;

  if (width < height * 1.25) {
    const artRoom = Math.max(2, height - 2 * edge - loaderHeight - 2 * gap);
    const logoWidth = Math.max(1, Math.min(450, width - 2 * edge, artRoom * 0.44 * launchLogoRatio));
    const mascotWidth = Math.max(1, Math.min(400, width - 2 * edge, artRoom * 0.56 * launchMascotRatio));
    const mascotHeight = mascotWidth / launchMascotRatio;
    const logoHeight = logoWidth / launchLogoRatio;
    const contentHeight = logoHeight + mascotHeight + loaderHeight + 2 * gap;
    const logoTop = Math.max(edge, (height - contentHeight) / 2);
    const loaderWidth = Math.min(360, Math.max(1, width - 2 * edge));
    const loaderTop = logoTop + logoHeight + gap;
    return {
      logoWidth, logoTop, logoLeft: (width - logoWidth) / 2,
      mascotWidth, mascotRight: (width - mascotWidth) / 2,
      mascotBottom: height - logoTop - contentHeight,
      loaderWidth, loaderTop, loaderLeft: (width - loaderWidth) / 2, trackHeight,
    };
  }

  const columnWidth = Math.max(1, (width - 2 * edge - gap) * 0.56);
  const logoWidth = Math.max(1, Math.min(columnWidth, (height - 2 * edge - loaderHeight - gap) * launchLogoRatio));
  const logoHeight = logoWidth / launchLogoRatio;
  const logoTop = Math.max(edge, (height - logoHeight - loaderHeight - gap) / 2);
  const mascotWidth = Math.max(1, Math.min(width - 2 * edge - gap - columnWidth, (height - 2 * edge) * launchMascotRatio));
  return {
    logoWidth, logoTop, logoLeft: edge + (columnWidth - logoWidth) / 2,
    mascotWidth, mascotRight: edge, mascotBottom: edge,
    loaderWidth: columnWidth, loaderTop: logoTop + logoHeight + gap,
    loaderLeft: edge, trackHeight,
  };
}
