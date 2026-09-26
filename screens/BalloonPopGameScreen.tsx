import React from "react";
import UrduBalloonPopGame from "../components/UrduBalloonPopGame";
import { useApp } from "../context/AppContext";

export default function BalloonPopGameScreen() {
  const { back, complete, progress } = useApp();

  return (
    <UrduBalloonPopGame
      motionEnabled={progress.motion}
      backgroundSource={require("../assets/balloon-pop/sky-playground-background.png")}
      onExit={back}
      onComplete={() => complete("game-balloon-pop", "Urdu Balloon Pop", 6)}
    />
  );
}
