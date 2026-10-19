import { Asset } from "expo-asset";
import type { Route } from "../context/types";
import {
  animalsAudioSources,
  bodyAudioSources,
  colorsAudioSources,
  daysAudioSources,
  lettersAudioSources,
  monthsAudioSources,
  wordsAudioSources,
} from "./learn-audio-sources";
import { gameAudioSources } from "./game-audio-sources";
import {
  tracingCoachAudioSources,
  tracingLetterAudioSources,
} from "./tracing-audio-sources";
import { littleWords } from "./little-words";
import { numberAudioSources } from "./little-number-audio-sources";
import {
  letterArtBounds,
  letterArtOverrides,
  letterArtSheets,
} from "./little-letter-art";

type AssetModule = number;

const learning3dImages: Record<string, AssetModule> = {
  egg: require("../assets/learning-objects-3d/egg-v1.webp"),
  banana: require("../assets/learning-objects-3d/banana-v1.webp"),
  grapes: require("../assets/learning-objects-3d/grapes-v1.webp"),
  watermelon: require("../assets/learning-objects-3d/watermelon-v1.webp"),
};

const letterImages = Object.values(letterArtOverrides) as AssetModule[];
const wordImages = Array.from(
  new Set(
    littleWords.flatMap((word) => {
      if (word.picture.startsWith("letter-art:")) {
        const index = Number(word.picture.slice("letter-art:".length));
        const override = letterArtOverrides[index];
        if (override) return [override as AssetModule];
        const bounds = letterArtBounds[index];
        return bounds
          ? [letterArtSheets[bounds.sheet].source as AssetModule]
          : [];
      }
      if (word.picture.startsWith("learning-3d:")) {
        const id = word.picture.slice("learning-3d:".length);
        return id in learning3dImages ? [learning3dImages[id]] : [];
      }
      return [];
    }),
  ),
);

const lessonImages: Record<string, AssetModule[]> = {
  alphabets: [
    require("../assets/little-letters/lesson-background-v3.webp"),
    require("../assets/little-letters/guide-bear.webp"),
    ...letterImages,
  ],
  numbers: [
    require("../assets/little-numbers/count-me-in-background.webp"),
    require("../assets/little-letters/guide-bear.webp"),
    require("../assets/art/learning-objects.webp"),
  ],
  words: [
    require("../assets/little-words/lesson-background-v4.webp"),
    require("../assets/little-words/guide-bear-classic-v3.webp"),
    require("../assets/art/learning-objects.webp"),
    ...wordImages,
    ...Object.values(learning3dImages),
  ],
  colors: [
    require("../assets/little-colors/lesson-background-v5.webp"),
    require("../assets/little-colors/guide-bear-artist-v2.webp"),
    require("../assets/little-colors/object-red-v2.webp"),
    require("../assets/little-colors/object-yellow-v2.webp"),
    require("../assets/little-colors/object-purple-v2.webp"),
    require("../assets/little-colors/object-pink-v2.webp"),
    require("../assets/little-colors/object-orange-v2.webp"),
    require("../assets/little-colors/object-green-v2.webp"),
    require("../assets/little-colors/object-blue-v2.webp"),
    require("../assets/little-colors/object-brown-v2.webp"),
  ],
  animals: [
    require("../assets/little-animals/lesson-background-v5.webp"),
    require("../assets/little-animals/guide-bear-explorer-v2.webp"),
    require("../assets/little-animals/parrot.webp"),
    require("../assets/little-animals/peacock.webp"),
    require("../assets/little-animals/duck.webp"),
    require("../assets/little-animals/sparrow.webp"),
    require("../assets/little-animals/elephant.webp"),
    require("../assets/little-animals/rabbit.webp"),
    require("../assets/little-animals/cat.webp"),
    require("../assets/little-animals/lion.webp"),
    require("../assets/little-animals/goat.webp"),
  ],
  body: [
    require("../assets/little-body/lesson-background-v3.webp"),
    require("../assets/little-body/boy.webp"),
    require("../assets/little-body/head.webp"),
    require("../assets/little-body/eye.webp"),
    require("../assets/little-body/ear.webp"),
    require("../assets/little-body/nose.webp"),
    require("../assets/little-body/mouth.webp"),
    require("../assets/little-body/hand.webp"),
    require("../assets/little-body/leg.webp"),
    require("../assets/little-body/foot.webp"),
  ],
  days: [
    require("../assets/little-days/happy-days-room.webp"),
    require("../assets/little-days/monday.webp"),
    require("../assets/little-days/tuesday.webp"),
    require("../assets/little-days/wednesday.webp"),
    require("../assets/little-days/thursday.webp"),
    require("../assets/little-days/friday.webp"),
    require("../assets/little-days/saturday.webp"),
    require("../assets/little-days/sunday.webp"),
  ],
  months: [
    require("../assets/little-months/lesson-background-v3.webp"),
    require("../assets/little-letters/guide-bear.webp"),
    require("../assets/little-months/january.webp"),
    require("../assets/little-months/february.webp"),
    require("../assets/little-months/march.webp"),
    require("../assets/little-months/april.webp"),
    require("../assets/little-months/may.webp"),
    require("../assets/little-months/june.webp"),
    require("../assets/little-months/july.webp"),
    require("../assets/little-months/august.webp"),
    require("../assets/little-months/september.webp"),
    require("../assets/little-months/october.webp"),
    require("../assets/little-months/november.webp"),
    require("../assets/little-months/december.webp"),
  ],
};

const numberAudio: AssetModule[] = [...numberAudioSources];

const lessonAudio: Record<string, number[]> = {
  alphabets: Object.values(lettersAudioSources),
  numbers: numberAudio,
  words: Object.values(wordsAudioSources),
  colors: Object.values(colorsAudioSources),
  animals: Object.values(animalsAudioSources),
  body: Object.values(bodyAudioSources),
  days: Object.values(daysAudioSources),
  months: Object.values(monthsAudioSources),
};

const balloonImages: AssetModule[] = [
  require("../assets/balloon-pop/sky-playground-background.webp"),
  require("../assets/balloon-pop/golden-objects/pomegranate.webp"),
  require("../assets/balloon-pop/golden-objects/cat.webp"),
  require("../assets/balloon-pop/golden-objects/kite.webp"),
  require("../assets/balloon-pop/golden-objects/butterfly.webp"),
  require("../assets/balloon-pop/golden-objects/airplane.webp"),
  require("../assets/balloon-pop/golden-objects/moon.webp"),
  require("../assets/balloon-pop/golden-objects/tree.webp"),
  require("../assets/balloon-pop/golden-objects/train.webp"),
  require("../assets/balloon-pop/golden-objects/apple.webp"),
  require("../assets/balloon-pop/golden-objects/lion.webp"),
  require("../assets/balloon-pop/golden-objects/glasses.webp"),
  require("../assets/balloon-pop/golden-objects/gazelle.webp"),
];

const jorTorImages: AssetModule[] = [
  require("../assets/jor-tor/meadow-background.webp"),
  require("../assets/jor-tor/words/dil.webp"),
  require("../assets/jor-tor/words/aam.webp"),
  require("../assets/jor-tor/words/seb.webp"),
  require("../assets/jor-tor/words/billi.webp"),
  require("../assets/jor-tor/words/qalam.webp"),
  require("../assets/jor-tor/words/paani.webp"),
  require("../assets/jor-tor/words/kitaab.webp"),
  require("../assets/jor-tor/words/phool.webp"),
];

const letterMatchImages: AssetModule[] = [
  require("../assets/letter-match/quiet-hills-background.webp"),
  require("../assets/letter-match/objects/pomegranate.webp"),
  require("../assets/letter-match/objects/cat.webp"),
  require("../assets/letter-match/objects/kite.webp"),
  require("../assets/letter-match/objects/butterfly.webp"),
  require("../assets/letter-match/objects/airplane.webp"),
  require("../assets/letter-match/objects/moon.webp"),
  require("../assets/letter-match/objects/tree.webp"),
  require("../assets/letter-match/objects/train.webp"),
  require("../assets/letter-match/objects/apple.webp"),
  require("../assets/letter-match/objects/rabbit.webp"),
  require("../assets/letter-match/objects/lion.webp"),
  require("../assets/letter-match/objects/elephant.webp"),
  require("../assets/letter-match/objects/parrot.webp"),
  require("../assets/letter-match/objects/duck.webp"),
  require("../assets/letter-match/objects/nose.webp"),
];

function nestedModules(value: unknown): number[] {
  if (typeof value === "number") return [value];
  if (Array.isArray(value)) return value.flatMap(nestedModules);
  if (value && typeof value === "object")
    return Object.values(value).flatMap(nestedModules);
  return [];
}

export function isPreloadRoute(route: Route): boolean {
  return (
    route.name === "lesson" ||
    route.name === "trace" ||
    route.name === "game" ||
    route.name === "balloonPop" ||
    route.name === "jorTor" ||
    route.name === "letterMatch"
  );
}

function routeModules(route: Route): AssetModule[] {
  const mascot = require("../assets/loading/bhalu-front.webp");
  if (route.name === "lesson") {
    const category = String(route.params?.category || "alphabets");
    return [
      mascot,
      ...(lessonImages[category] || lessonImages.alphabets),
      ...(lessonAudio[category] || lessonAudio.alphabets),
    ];
  }
  if (route.name === "trace") {
    return [
      mascot,
      require("../assets/tracing/trace-garden-background.webp"),
      require("../assets/tracing/trace-coach-bhalu.webp"),
      ...Object.values(tracingLetterAudioSources),
      ...Object.values(tracingCoachAudioSources),
    ];
  }
  if (route.name === "balloonPop")
    return [
      mascot,
      ...balloonImages,
      ...nestedModules(gameAudioSources.common),
      ...nestedModules(gameAudioSources.balloonPop),
    ];
  if (route.name === "jorTor")
    return [
      mascot,
      ...jorTorImages,
      ...nestedModules(gameAudioSources.common),
      ...nestedModules(gameAudioSources.jorTor),
    ];
  if (route.name === "letterMatch")
    return [
      mascot,
      ...letterMatchImages,
      ...nestedModules(gameAudioSources.common),
      ...nestedModules(gameAudioSources.letterMatch),
    ];
  if (route.name === "game") {
    const kind =
      route.params?.type === "memory" ? "peekabooPairs" : "picturePals";
    return [
      mascot,
      ...nestedModules(gameAudioSources.common),
      ...nestedModules(gameAudioSources[kind]),
    ];
  }
  return [mascot];
}

export async function preloadActivityRoute(
  route: Route,
  onProgress: (progress: number) => void,
): Promise<void> {
  const modules = [...new Set(routeModules(route))];
  if (modules.length === 0) {
    onProgress(1);
    return;
  }

  let next = 0;
  let finished = 0;
  const worker = async () => {
    while (next < modules.length) {
      const moduleId = modules[next++];
      try {
        await Asset.loadAsync(moduleId);
      } catch {
        // Keep the activity usable if one optional media asset is unavailable.
      }
      finished += 1;
      onProgress(finished / modules.length);
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(6, modules.length) }, () => worker()),
  );
}
