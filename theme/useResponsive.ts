import { createContext, useContext, useMemo } from "react";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  createResponsiveTokens,
  getGridColumns,
  getLayoutMetrics,
} from "./responsive";

/** A shell may already have consumed its safe area and measured its content. */
export const ResponsiveViewportContext = createContext<{
  width: number;
  height: number;
  safeAreaApplied: boolean;
} | null>(null);

/** A mounted responsive stage opts into portrait presentation in its shell. */
export const ResponsivePresentationContext = createContext<
  ((enabled: boolean) => void) | null
>(null);

export function useResponsive() {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const viewport = useContext(ResponsiveViewportContext);
  return useMemo(() => {
    const windowMetrics = getLayoutMetrics(width, height, insets);
    const metrics = viewport
      ? {
          ...windowMetrics,
          safeWidth: viewport.width,
          safeHeight: viewport.height,
        }
      : windowMetrics;
    const tokens = createResponsiveTokens(metrics.scale);
    return {
      ...metrics,
      metrics,
      tokens,
      s: tokens.s,
      fs: tokens.fs,
      fontScale,
      safeAreaApplied: viewport?.safeAreaApplied ?? false,
      columns: (minimumWidth?: number, gap?: number, maximum?: number) =>
        getGridColumns(metrics.safeWidth, minimumWidth, gap, maximum),
    };
  }, [
    width,
    height,
    fontScale,
    insets.top,
    insets.right,
    insets.bottom,
    insets.left,
    viewport?.width,
    viewport?.height,
    viewport?.safeAreaApplied,
  ]);
}
