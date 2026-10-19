import React from "react";
import UrduBalloonPopGame from "../components/UrduBalloonPopGame";
import { useApp } from "../context/AppContext";

export default function BalloonPopGameScreen() {
  const { back, complete, progress, updateProgress } = useApp();

  return (
    <UrduBalloonPopGame
      soundEnabled={progress.sound}
      motionEnabled={progress.motion}
      backgroundSource={require("../assets/balloon-pop/sky-playground-background.webp")}
      onExit={back}
      onToggleSound={() => updateProgress({ sound: true })}
      onComplete={() => complete("game-balloon-pop", "Urdu Balloon Pop", 6)}
    />
  );
}
