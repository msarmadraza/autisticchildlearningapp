import React, { useId } from "react";
import { Platform } from "react-native";
import Svg, { Defs, Path, RadialGradient, Stop } from "react-native-svg";
import glyphs from "../assets/little-letters/glyphs.json";

function tint(hex: string, white: number) {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.replace(/./g, "$&$&") : value;
  if (!/^[\da-f]{6}$/i.test(full)) return hex;
  const channels = [0, 2, 4].map((offset) => {
    const channel = parseInt(full.slice(offset, offset + 2), 16);
    return Math.round(channel + (255 - channel) * white)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

export default function LittleLetterGlyph({
  id,
  size,
  color = "#F25D58",
}: {
  id: string;
  size: number;
  /** The dominant colour of the lesson's illustration. */
  color?: string;
}) {
  const gradientId = `letter-${useId().replace(/:/g, "")}`;
  const glyph = glyphs[id as keyof typeof glyphs];
  // Each viewBox already centers the full outline, including dots and tails.
  // Keep the SVG viewport fixed instead of lifting it with native transforms.
  return (
    <Svg
      width={size}
      height={size}
      viewBox={glyph.viewBox}
      preserveAspectRatio="xMidYMid meet"
      {...(Platform.OS === "web"
        ? { "aria-hidden": true }
        : { accessible: false })}
    >
      <Defs>
        <RadialGradient id={gradientId} cx="34%" cy="28%" rx="78%" ry="78%">
          <Stop offset="0" stopColor={tint(color, 0.24)} />
          <Stop offset="0.6" stopColor={tint(color, 0.06)} />
          <Stop offset="1" stopColor={color} />
        </RadialGradient>
      </Defs>
      <Path d={glyph.path} fill={`url(#${gradientId})`} />
    </Svg>
  );
}
