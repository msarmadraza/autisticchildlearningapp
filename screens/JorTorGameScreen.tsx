import React from "react";
import JorTorExpressGame from "../components/JorTorExpressGame";
import { useApp } from "../context/AppContext";

export default function JorTorGameScreen() {
  const { back, complete, progress, updateProgress } = useApp();

  return (
    <JorTorExpressGame
      soundEnabled={progress.sound}
      motionEnabled={progress.motion}
      onExit={back}
      onToggleSound={() => updateProgress({ sound: !progress.sound })}
      onComplete={() => complete("game-jor-tor", "Harf Dhundo", 6)}
    />
  );
}
