import React from "react";
import GamesGallery, {
  GameGalleryItem,
  GamesGalleryStatus,
} from "../components/GamesGallery";
import { useApp } from "../context/AppContext";

export default function GamesScreen() {
  const { back, navigate, progress, route } = useApp();
  const requestedState = route.params?.galleryState;
  const status: GamesGalleryStatus =
    requestedState === "loading" || requestedState === "error"
      ? requestedState
      : "ready";
  const done = (id: string) => progress.completed.includes(id);

  const featured: GameGalleryItem = {
    id: "balloon-pop",
    title: "Urdu Balloon Pop",
    urdu: "حرفوں کے غبارے",
    skill: "Listen · Find the letter · Pop!",
    preview: "balloon",
    tone: "blue",
    completed: done("game-balloon-pop"),
    onPress: () => navigate("balloonPop"),
  };

  const games: GameGalleryItem[] =
    requestedState === "empty"
      ? []
      : [
          {
            id: "missing-letter",
            title: "Missing letter",
            urdu: "حرف ڈھونڈو",
            skill: "Build an Urdu word",
            a11yLead: "FIND THE MISSING LETTER",
            preview: "missing-letter",
            tone: "purple",
            completed: done("game-jor-tor"),
            onPress: () => navigate("jorTor"),
          },
          {
            id: "letter-match",
            title: "Urdu Letter Match",
            urdu: "حرف ملاؤ",
            skill: "Pair letters and pictures",
            preview: "letter-match",
            tone: "blue",
            completed: done("game-letter-match"),
            onPress: () => navigate("letterMatch"),
          },
          {
            id: "picture-pals",
            title: "Picture pals",
            urdu: "تصویر ملاؤ",
            skill: "Find the matching picture",
            preview: "picture-pals",
            tone: "green",
            completed: done("game-match"),
            onPress: () => navigate("game", { type: "match" }),
          },
          {
            id: "peekaboo-pairs",
            title: "Peekaboo pairs",
            urdu: "جوڑی ڈھونڈو",
            skill: "Remember and find a pair",
            preview: "peekaboo",
            tone: "coral",
            completed: done("game-memory"),
            onPress: () => navigate("game", { type: "memory" }),
          },
        ];

  return (
    <GamesGallery
      featured={featured}
      games={games}
      status={status}
      errorMessage={
        status === "error"
          ? "The games did not load this time. Your stars and progress are still safe."
          : undefined
      }
      onRetry={() => navigate("games")}
      onBack={back}
    />
  );
}
