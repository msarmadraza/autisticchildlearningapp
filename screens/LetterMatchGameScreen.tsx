import React from "react";
import UrduLetterMatchGame from "../components/UrduLetterMatchGame";
import { useApp } from "../context/AppContext";

export default function LetterMatchGameScreen() {
  const { back, complete, progress, updateProgress } = useApp();

  return (
    <UrduLetterMatchGame
      motionEnabled={progress.motion}
      soundEnabled={progress.sound}
      onExit={back}
      onToggleSound={() => updateProgress({ sound: true })}
      onComplete={() => complete("game-letter-match", "Urdu Letter Match", 6)}
    />
  );
}
