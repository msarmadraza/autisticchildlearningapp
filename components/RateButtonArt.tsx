import React from "react";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

/**
 * The dashboard Rate button face.
 *
 * Drawn as vector rather than shipped as a 3x PNG like its neighbours so it
 * stays crisp at every `actionSize`. Geometry mirrors
 * `assets/dashboard/ui/rate-button.svg`, which is the source of truth if the
 * set is ever re-rendered to PNG — keep the two in step.
 */
export default function RateButtonArt({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      <Defs>
        <LinearGradient id="rate-face" x2="0" y2="1">
          <Stop stopColor="#FFB63F" />
          <Stop offset=".55" stopColor="#F28A1B" />
          <Stop offset="1" stopColor="#D96E0C" />
        </LinearGradient>
      </Defs>
      {/* Drop shadow, body, then the lit face — the same three-layer stack the
          speaker and gift buttons use, so the row reads as one set. */}
      <Rect x="2.5" y="4.5" width="39" height="37.5" rx="13" fill="#55260A" opacity={0.22} />
      <Rect
        x="3"
        y="2"
        width="38"
        height="38"
        rx="12"
        fill="#9C4A07"
        stroke="#6E340A"
        strokeWidth={1.65}
      />
      <Rect x="4.5" y="3.5" width="35" height="33" rx="10.5" fill="url(#rate-face)" />
      <Path
        d="M8 11.7a7 7 0 0 1 6.5-5.2h6.8"
        fill="none"
        stroke="#FFF1CF"
        strokeOpacity={0.64}
        strokeWidth={1.45}
        strokeLinecap="round"
      />
      <Path
        d="M22 11.4 24.65 18.16 31.89 18.59 26.28 23.19 28.11 30.21 22 26.3 15.89 30.21 17.72 23.19 12.11 18.59 19.35 18.16Z"
        fill="#FFF8E4"
        stroke="#B4560A"
        strokeWidth={1.15}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
