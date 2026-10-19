import React, { useEffect, useState } from "react";
import { appAudio } from "../audio/app-audio";
import { Modal, View } from "react-native";
import { colors } from "../theme";
import { Button, Icon, Mascot, Tap, TextLabel } from "./ui";
export default function ParentGate({
  onUnlock,
  onClose,
}: {
  onUnlock: () => void;
  onClose: () => void;
}) {
  useEffect(() => { appAudio.play("panel-open"); }, []);
  const close = () => { appAudio.play("panel-close"); onClose(); };
  const [question] = useState(() => {
    const a = 13 + Math.floor(Math.random() * 6);
    const b = 6 + Math.floor(Math.random() * 5);
    return { a, b };
  });
  const answer = String(question.a + question.b);
  const [input, setInput] = useState("");
  const [retry, setRetry] = useState(false);
  const check = () => {
    if (input === answer) onUnlock();
    else {
      setInput("");
      setRetry(true);
    }
  };
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={close}>
      <View
        style={{
          flex: 1,
          backgroundColor: "#183B4260",
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
        }}
      >
        <View
          style={{
            backgroundColor: colors.cream,
            borderRadius: 32,
            width: "100%",
            maxWidth: 370,
            padding: 25,
            gap: 13,
          }}
        >
          <Tap
            label="Close parent gate"
            onPress={close}
            sound={null}
            style={{
              alignSelf: "flex-end",
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="close" />
          </Tap>
          <Mascot
            mood="thinking"
            size={97}
            style={{ alignSelf: "center", marginTop: -36 }}
          />
          <TextLabel size={25} weight="black" style={{ textAlign: "center" }}>
            A little grown-up moment
          </TextLabel>
          <TextLabel
            size={13}
            color={colors.muted}
            style={{ textAlign: "center" }}
          >
            {retry
              ? "Let’s try that once more."
              : "Please ask your grown-up to help."}
          </TextLabel>
          <TextLabel size={26} style={{ textAlign: "center" }}>
            {question.a} + {question.b} = {input || "?"}
          </TextLabel>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 8,
            }}
          >
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0"].map(
              (n) => (
                <Tap
                  key={n}
                  label={n === "⌫" ? "Delete digit" : n}
                  onPress={() =>
                    setInput((v) =>
                      n === "⌫" ? v.slice(0, -1) : v.length < 3 ? v + n : v,
                    )
                  }
                  style={{
                    width: 79,
                    height: 47,
                    backgroundColor: "#fff",
                    borderWidth: 1,
                    borderColor: colors.line,
                    borderRadius: 15,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <TextLabel size={21}>{n}</TextLabel>
                </Tap>
              ),
            )}
          </View>
          <Button
            title="Continue"
            icon="lock-open-outline"
            onPress={check}
            disabled={!input}
          />
        </View>
      </View>
    </Modal>
  );
}
