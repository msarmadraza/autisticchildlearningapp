import React from "react";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Path,
  Circle,
  Ellipse,
  G,
  Text as SvgText,
} from "react-native-svg";
export type ToyKind =
  "learn" | "trace" | "games" | "stories" | "garden" | "speak";
export default function ToyArt({
  kind,
  size = 100,
}: {
  kind: ToyKind;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id="cream" x1="0" y1="0" x2="1" y2="1">
          <Stop stopColor="#FFFDF3" />
          <Stop offset="1" stopColor="#E5DAC1" />
        </LinearGradient>
        <LinearGradient id="green" x1="0" y1="0" x2="1" y2="1">
          <Stop stopColor="#AED787" />
          <Stop offset="1" stopColor="#5A9E62" />
        </LinearGradient>
        <LinearGradient id="pink" x1="0" y1="0" x2="1" y2="1">
          <Stop stopColor="#FFB0B4" />
          <Stop offset="1" stopColor="#E66B87" />
        </LinearGradient>
        <LinearGradient id="blue" x1="0" y1="0" x2="1" y2="1">
          <Stop stopColor="#89DAEE" />
          <Stop offset="1" stopColor="#40A5D0" />
        </LinearGradient>
        <LinearGradient id="purple" x1="0" y1="0" x2="1" y2="1">
          <Stop stopColor="#BAA4E8" />
          <Stop offset="1" stopColor="#8C6AC9" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="60" cy="105" rx="38" ry="7" fill="#354532" opacity=".09" />
      {kind === "learn" && (
        <G transform="rotate(-10 60 60)">
          <Rect x="23" y="17" width="74" height="86" rx="15" fill="#4E8F60" />
          <Rect
            x="19"
            y="12"
            width="74"
            height="86"
            rx="15"
            fill="url(#green)"
          />
          <Rect
            x="27"
            y="20"
            width="58"
            height="69"
            rx="10"
            fill="url(#cream)"
          />
          <Path
            d="M61 34 Q58 52 59 70"
            stroke="#5B9453"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <Path
            d="M35 27 H73"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".8"
          />
          <Circle cx="91" cy="89" r="19" fill="#F48D7D" />
          <Path d="M90 69 Q92 59 100 63 Q100 71 90 72" fill="#629F56" />
        </G>
      )}
      {kind === "trace" && (
        <G transform="rotate(27 60 60)">
          <Rect x="45" y="14" width="29" height="75" rx="7" fill="#CB526F" />
          <Rect x="40" y="11" width="29" height="75" rx="7" fill="url(#pink)" />
          <Path d="M40 83 L54 109 L69 83" fill="#F0C68F" />
          <Path d="M50 101 L54 109 L59 101" fill="#59616F" />
          <Path d="M40 32 H69" stroke="#FDE091" strokeWidth="10" />
          <Path
            d="M47 44 V77"
            stroke="#FFD2D4"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </G>
      )}
      {kind === "games" && (
        <G transform="rotate(-8 60 60)">
          <Path
            d="M34 36 Q15 41 12 78 Q9 105 27 99 L45 82 H77 L93 100 Q114 106 108 78 Q104 43 86 37 Z"
            fill="#DAD8D0"
          />
          <Path
            d="M32 31 Q13 37 10 73 Q7 98 25 93 L43 77 H75 L91 94 Q111 100 105 72 Q101 37 83 32 Z"
            fill="url(#cream)"
          />
          <Rect x="23" y="49" width="30" height="10" rx="4" fill="#50A8CE" />
          <Rect x="33" y="39" width="10" height="30" rx="4" fill="#50A8CE" />
          <Circle cx="79" cy="45" r="6" fill="#F8AD50" />
          <Circle cx="91" cy="57" r="6" fill="#F28A88" />
          <Circle cx="79" cy="69" r="6" fill="#8BBB7D" />
          <Circle cx="67" cy="57" r="6" fill="#9A83CE" />
          <Path
            d="M47 24 Q49 13 64 16"
            stroke="#9C9FA4"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </G>
      )}
      {kind === "stories" && (
        <G transform="rotate(-7 60 60)">
          <Path
            d="M10 30 Q35 21 58 34 Q81 22 107 32 V98 Q82 88 58 101 Q31 89 10 98 Z"
            fill="#6D60AD"
          />
          <Path
            d="M13 23 Q36 15 58 29 Q82 16 104 26 V89 Q81 80 58 95 Q33 81 13 89 Z"
            fill="url(#cream)"
          />
          <Path d="M17 28 Q38 23 55 33 V86 Q37 77 17 83 Z" fill="url(#blue)" />
          <Path
            d="M62 33 Q83 22 100 30 V84 Q83 78 62 88 Z"
            fill="url(#purple)"
          />
          <Circle cx="38" cy="47" r="10" fill="#FFE39C" />
          <Path
            d="M17 73 L30 56 L42 71 L48 64 L55 77 V86 Q37 77 17 83 Z"
            fill="#80B7A3"
          />
          <Path
            d="M78 46 L81 53 L89 54 L83 59 L85 67 L78 63 L71 67 L73 59 L67 54 L75 53 Z"
            fill="#FFDB78"
          />
          <Circle cx="92" cy="41" r="2" fill="#fff" />
          <Circle cx="69" cy="73" r="2" fill="#fff" />
        </G>
      )}
      {kind === "garden" && (
        <G>
          <Path d="M36 68 H87 L80 103 H43 Z" fill="#E69B75" />
          <Path d="M40 73 H82" stroke="#CE815E" strokeWidth="6" />
          <Rect x="32" y="62" width="59" height="15" rx="6" fill="#F7B48D" />
          <Path
            d="M62 63 V36"
            stroke="#67A36D"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <Path d="M62 54 Q30 57 32 35 Q57 30 62 54" fill="url(#green)" />
          <Path d="M64 45 Q64 18 91 19 Q92 43 64 45" fill="url(#green)" />
          <Circle cx="61" cy="29" r="13" fill="#FFD56F" />
          <Circle cx="62" cy="13" r="11" fill="#F59A98" />
          <Circle cx="45" cy="24" r="11" fill="#F59A98" />
          <Circle cx="51" cy="42" r="11" fill="#F59A98" />
          <Circle cx="73" cy="40" r="11" fill="#F59A98" />
          <Circle cx="78" cy="21" r="11" fill="#F59A98" />
          <Circle cx="61" cy="28" r="11" fill="#FFD56F" />
        </G>
      )}
      {kind === "speak" && (
        <G transform="rotate(8 60 60)">
          <Rect
            x="40"
            y="12"
            width="40"
            height="62"
            rx="20"
            fill="url(#pink)"
          />
          <Path
            d="M30 58 Q30 89 60 89 Q90 89 90 58 M60 90 V107 M45 107 H75"
            stroke="#AA7687"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M48 25 H69 M47 36 H69 M47 47 H69"
            stroke="#FFD0D3"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </G>
      )}
    </Svg>
  );
}
