import React from "react";
import { ImageSourcePropType } from "react-native";
import { useApp } from "../context/AppContext";
import { categories } from "../data/learning";
import LearningHub, { LearningHubLesson } from "../components/LearningHub";

const art: Record<string, ImageSourcePropType> = {
  alphabets: require("../assets/user-art/cutouts/alphabet-easel-cutout.webp"),
  numbers: require("../assets/user-art/cutouts/numbers-board-cutout.webp"),
  words: require("../assets/user-art/cutouts/apple-word-cutout.webp"),
  colors: require("../assets/user-art/cutouts/colors-palette-cutout.webp"),
  body: require("../assets/user-art/cutouts/body-parts-cutout.webp"),
  days: require("../assets/user-art/cutouts/days-cutout.webp"),
  months: require("../assets/user-art/cutouts/months-cutout.webp"),
  animals: require("../assets/user-art/cutouts/bird-cutout.webp"),
};

export default function LearnScreen() {
  const { navigate, progress, back } = useApp();
  const lessons: LearningHubLesson[] = categories.map((category) => {
    const { id, title, urdu, color, ink } = category;
    return {
      id,
      title,
      urdu,
      color,
      ink,
      art: art[id],
      done: progress.completed.includes(`lesson-${id}`),
    };
  });

  return (
    <LearningHub
      learnerName={progress.name}
      lessons={lessons}
      onOpenLesson={(lesson) =>
        navigate("lesson", { category: lesson.id })
      }
      onBack={back}
    />
  );
}
