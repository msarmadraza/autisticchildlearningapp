import React from "react";
import LittleLetterPicture from "./LittleLetterPicture";
import CountingObjects from "./CountingObjects";
import { Image, ImageSourcePropType, Text, View } from "react-native";
import Svg, {
  Circle,
  Ellipse,
  Path,
  Rect,
  G,
  Defs,
  RadialGradient,
  Stop,
} from "react-native-svg";
import objectBounds from "../assets/art/learning-object-bounds.json";

const objects = [
  "🥚",
  "🐱",
  "🪁",
  "🦋",
  "✈️",
  "🍓",
  "🍎",
  "🥭",
  "🍌",
  "🍇",
  "🍉",
  "🌻",
  "🌿",
  "🌸",
  "🐘",
  "🐰",
  "🐠",
  "🐦",
  "✋",
  "👁️",
  "👂",
  "👃",
  "🦶",
  "🌱",
  "🌷",
  "🌳",
  "🌈",
  "🧸",
  "⛄",
  "🧣",
  "🌼",
  "🌦️",
  "☀️",
  "🎒",
  "🍂",
  "❄️",
];
const aliases: Record<string, string> = {
  "🐥": "🐦",
  "👋": "✋",
  "🖐️": "✋",
  "🍃": "🌿",
  "🍁": "🍂",
  "🌞": "☀️",
  "🐻": "🧸",
};

const jorTorPictures: Record<string, ImageSourcePropType> = {
  "jor-tor:dil": require("../assets/jor-tor/words/dil.webp"),
  "jor-tor:aam": require("../assets/jor-tor/words/aam.webp"),
  "jor-tor:seb": require("../assets/jor-tor/words/seb.webp"),
  "jor-tor:billi": require("../assets/jor-tor/words/billi.webp"),
  "jor-tor:qalam": require("../assets/jor-tor/words/qalam.webp"),
  "jor-tor:paani": require("../assets/jor-tor/words/paani.webp"),
  "jor-tor:kitaab": require("../assets/jor-tor/words/kitaab.webp"),
  "jor-tor:phool": require("../assets/jor-tor/words/phool.webp"),
};

const learning3dPictures: Record<string, ImageSourcePropType> = {
  "learning-3d:egg": require("../assets/learning-objects-3d/egg-v1.webp"),
  "learning-3d:banana": require("../assets/learning-objects-3d/banana-v1.webp"),
  "learning-3d:grapes": require("../assets/learning-objects-3d/grapes-v1.webp"),
  "learning-3d:watermelon": require("../assets/learning-objects-3d/watermelon-v1.webp"),
};

export default function Picture({
  value,
  size = 80,
}: {
  value: string;
  size?: number;
}) {
  const learning3dPicture = learning3dPictures[value];
  if (learning3dPicture) {
    return (
      <Image
        source={learning3dPicture}
        resizeMode="contain"
        style={{ width: size, height: size }}
        accessibilityLabel={value.slice("learning-3d:".length)}
      />
    );
  }
  const jorTorPicture = jorTorPictures[value];
  if (jorTorPicture) {
    return (
      <Image
        source={jorTorPicture}
        resizeMode="contain"
        style={{ width: size, height: size }}
        accessibilityLabel={value.slice("jor-tor:".length)}
      />
    );
  }
  if (value.startsWith("number-count:")) {
    const count = Number(value.slice(13));
    if (Number.isInteger(count) && count >= 1 && count <= 10)
      return <CountingObjects value={count} width={size} height={size} />;
  }
  if (value.startsWith("letter-art:")) {
    const index = Number(value.slice(11));
    if (Number.isInteger(index) && index >= 0 && index < 40)
      return (
        <LittleLetterPicture index={index} size={size} label="Lesson picture" />
      );
  }
  const values = value.trim().split(/\s+/);
  if (values.length > 1)
    return (
      <View
        style={{
          width: size,
          height: size,
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          alignContent: "center",
        }}
      >
        {values.map((v, i) => (
          <Picture
            key={i}
            value={v}
            size={size / (values.length > 4 ? 3 : 2)}
          />
        ))}
      </View>
    );
  const item = aliases[value] || value;
  const index = objects.indexOf(item);
  if (index >= 0) {
    const box = objectBounds[index];
    const scale = (size * 0.94) / Math.max(box.width, box.height);
    return (
      <View
        accessible
        accessibilityLabel={value}
        style={{
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: box.width * scale,
            height: box.height * scale,
            overflow: "hidden",
          }}
        >
          <Image
            source={require("../assets/art/learning-objects.webp")}
            resizeMode="stretch"
            style={{
              position: "absolute",
              width: 1254 * scale,
              height: 1254 * scale,
              left: -box.x * scale,
              top: -box.y * scale,
            }}
          />
        </View>
      </View>
    );
  }
  const circleColor: Record<string, string> = {
    "🔴": "#ED8278",
    "🔵": "#72B7E3",
    "🟡": "#F4CF6C",
    "🟢": "#90BC7F",
  };
  if (circleColor[item])
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="c" cx="35%" cy="30%" r="70%">
            <Stop stopColor="#FFFFFF" stopOpacity=".4" />
            <Stop offset="1" stopColor={circleColor[item]} />
          </RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="38" fill={circleColor[item]} />
        <Circle cx="50" cy="50" r="38" fill="url(#c)" />
        <Ellipse
          cx="38"
          cy="30"
          rx="13"
          ry="7"
          fill="#fff"
          opacity=".45"
          transform="rotate(-30 38 30)"
        />
      </Svg>
    );
  if (["⭐", "✨", "🌟"].includes(item))
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path
          d="M50 7 Q54 6 57 17 L65 33 L86 37 Q99 40 88 49 L73 64 L76 86 Q77 97 66 91 L50 81 L29 92 Q19 96 22 84 L26 64 L10 48 Q2 39 15 37 L36 33 L44 14 Q46 8 50 7"
          fill="#EDBB54"
        />
        <Path
          d="M50 13 L63 38 L89 42 L69 62 L73 86 L50 74 L28 87 L32 62 L13 43 L39 38 Z"
          fill="#FFD772"
        />
        <Path
          d="M48 22 L39 43 L24 46"
          stroke="#FFF0B7"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    );
  if (item === "🍄")
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Ellipse cx="50" cy="88" rx="30" ry="6" fill="#C6BFA733" />
        <Rect x="38" y="47" width="27" height="40" rx="11" fill="#EED8B6" />
        <Path
          d="M13 55 Q15 13 49 13 Q83 13 89 55 Q86 66 51 66 Q18 66 13 55"
          fill="#E78D78"
        />
        <Circle cx="39" cy="31" r="8" fill="#FFEDCA" />
        <Circle cx="68" cy="46" r="9" fill="#FFEDCA" />
        <Circle cx="29" cy="52" r="5" fill="#FFEDCA" />
      </Svg>
    );
  if (item === "🐝")
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Ellipse
          cx="48"
          cy="31"
          rx="15"
          ry="20"
          fill="#CFEBF2"
          transform="rotate(-35 48 31)"
        />
        <Ellipse
          cx="69"
          cy="31"
          rx="15"
          ry="20"
          fill="#E3F4F4"
          transform="rotate(25 69 31)"
        />
        <Ellipse cx="51" cy="58" rx="32" ry="24" fill="#F7CF65" />
        <Path
          d="M43 36 Q34 61 44 80 M59 35 Q50 62 62 80"
          stroke="#8F7056"
          strokeWidth="9"
          fill="none"
        />
        <Circle cx="23" cy="56" r="15" fill="#F8D475" />
        <Circle cx="18" cy="53" r="3" fill="#594E41" />
        <Path
          d="M21 61 Q27 67 30 60"
          stroke="#8B704D"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    );
  if (["🌙", "💤"].includes(item))
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path
          d="M67 13 Q31 37 73 75 Q45 96 23 70 Q2 41 29 20 Q44 8 67 13"
          fill="#F5D780"
        />
        <Path
          d="M32 28 Q16 50 34 70"
          stroke="#FFF0BF"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    );
  if (item === "💧")
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path
          d="M50 10 Q87 53 81 69 Q73 91 50 91 Q17 90 17 64 Q19 45 50 10"
          fill="#79C7E7"
        />
        <Path
          d="M37 46 Q24 64 34 73"
          stroke="#D9F6FF"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    );
  if (item === "🌰")
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Ellipse cx="50" cy="59" rx="24" ry="28" fill="#B58764" />
        <Path d="M24 44 Q26 26 50 26 Q75 27 77 46Z" fill="#8E745A" />
        <Path
          d="M51 28 Q48 15 57 14"
          stroke="#8E745A"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </Svg>
    );
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ fontSize: size * 0.68 }}>{value}</Text>
    </View>
  );
}
