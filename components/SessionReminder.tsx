import React, { useEffect, useRef, useState } from "react";
import { AppState, Modal, View } from "react-native";
import { useApp } from "../context/AppContext";
import { Button, Mascot, TextLabel } from "./ui";
import { colors } from "../theme";

export default function SessionReminder() {
  const { progress, route, navigate } = useApp();
  const elapsed = useRef(0);
  const last = useRef(Date.now());
  const active = useRef(AppState.currentState === "active");
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      active.current = state === "active";
      last.current = Date.now();
    });
    return () => listener.remove();
  }, []);
  useEffect(() => {
    elapsed.current = 0;
    last.current = Date.now();
  }, [progress.dailyGoal, progress.onboarded]);
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const delta = Math.min(2000, now - last.current);
      last.current = now;
      if (
        active.current &&
        progress.onboarded &&
        !visible &&
        route.name !== "parents" &&
        route.name !== "sleep"
      )
        elapsed.current += delta;
      if (
        !visible &&
        elapsed.current >= progress.dailyGoal * 60000 &&
        ["home", "learn", "games", "stories", "garden", "profile"].includes(
          route.name,
        )
      )
        setVisible(true);
    }, 1000);
    return () => clearInterval(timer);
  }, [progress.dailyGoal, progress.onboarded, visible, route.name]);
  const close = () => {
    elapsed.current = 0;
    last.current = Date.now();
    setVisible(false);
  };
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType={progress.motion ? "fade" : "none"}
      onRequestClose={close}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "#28454E66",
          padding: 24,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 390,
            padding: 25,
            borderRadius: 32,
            backgroundColor: colors.cream,
            gap: 17,
          }}
        >
          <Mascot mood="sleepy" size={160} style={{ alignSelf: "center" }} />
          <TextLabel size={26} weight="black" style={{ textAlign: "center" }}>
            A lovely little adventure.
          </TextLabel>
          <TextLabel
            size={15}
            color={colors.muted}
            style={{ textAlign: "center" }}
          >
            Time for a stretch and a cuddle?{"\n"}Our garden will be here.
          </TextLabel>
          <Button
            title="Rest with Bhalu"
            icon="moon"
            color={colors.purple}
            onPress={() => {
              close();
              navigate("sleep");
            }}
          />
          <Button
            title="A little more play"
            secondary
            icon="sunny-outline"
            onPress={close}
          />
        </View>
      </View>
    </Modal>
  );
}
