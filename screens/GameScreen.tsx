import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import {
  Screen,
  ScreenHeader,
  TextLabel,
  Tap,
  Button,
  Icon,
  Mascot,
  SpeechBubble,
  ProgressBar,
} from "../components/ui";
import { useApp } from "../context/AppContext";
import { matchRounds } from "../data/learning";
import Picture from "../components/Picture";

const friends = [
  { picture: "🐰", urdu: "خرگوش" },
  { picture: "🐱", urdu: "بلی" },
  { picture: "🐦", urdu: "چڑیا" },
];
const deck = [0, 2, 1, 2, 0, 1];
export default function GameScreen() {
  const { route, complete } = useApp();
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(
    650,
    width - (width >= 900 ? 235 : 0) - (width < 500 ? 40 : 64),
  );
  const tileSize = Math.min(96, (contentWidth - 24) / 3 - 24);
  const choiceSize = Math.min(106, (contentWidth - 20) / 3 - 16);
  const memory = route.params?.type === "memory";
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<"none" | "try" | "yes">("none");
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [peek, setPeek] = useState(false);
  const turnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const peekTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (turnTimer.current) clearTimeout(turnTimer.current);
      if (peekTimer.current) clearTimeout(peekTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (turnTimer.current) clearTimeout(turnTimer.current);
    if (peekTimer.current) clearTimeout(peekTimer.current);
    setRound(0);
    setFeedback("none");
    setOpen([]);
    setMatched([]);
    setPeek(false);
  }, [memory]);
  const flip = (n: number) => {
    if (peek || open.length === 2 || matched.includes(n) || open.includes(n))
      return;
    const next = [...open, n];
    setOpen(next);
    if (next.length === 2) {
      const same = deck[next[0]] === deck[next[1]];
      setFeedback(same ? "yes" : "try");
      turnTimer.current = setTimeout(
        () => {
          if (same) setMatched((old) => [...old, ...next]);
          setOpen([]);
          setFeedback("none");
        },
        same ? 550 : 1200,
      );
    }
  };
  const givePeek = () => {
    if (open.length === 2 || peek) return;
    setPeek(true);
    peekTimer.current = setTimeout(() => setPeek(false), 1800);
  };
  const item = matchRounds[round];
  const finished = memory
    ? matched.length === deck.length
    : round === matchRounds.length - 1 && feedback === "yes";
  return (
    <Screen background={memory ? "#FBF9FF" : "#FFFDFA"}>
      <View style={{ width: "100%", maxWidth: 650, alignSelf: "center" }}>
        <View style={{ marginBottom: 22 }}>
          <ScreenHeader
            title={memory ? "Peekaboo pairs" : "Picture pals"}
            subtitle={
              memory
                ? "Little friends are hiding here"
                : "Find a matching little friend"
            }
          />
        </View>
        <View style={s.progress}>
          <Icon name="star" size={20} color="#EABC53" />
          <View style={{ flex: 1 }}>
            <ProgressBar
              value={
                memory
                  ? matched.length / deck.length
                  : (round + (feedback === "yes" ? 1 : 0)) / matchRounds.length
              }
              color={memory ? "#A18CCB" : "#67B796"}
            />
          </View>
          <TextLabel size={13} weight="extra" color="#849892">
            {memory
              ? `${matched.length / 2} / 3`
              : `${round + (feedback === "yes" ? 1 : 0)} / 4`}
          </TextLabel>
        </View>
        {memory ? (
          <>
            <View style={s.instructions}>
              <Icon name="hand-left" size={20} color="#A28AC8" />
              <TextLabel size={19} weight="extra" color="#725C91">
                Tap two. Find a pair!
              </TextLabel>
            </View>
            <View style={s.memoryGrid}>
              {deck.map((friend, n) => {
                const show = peek || open.includes(n) || matched.includes(n);
                const done = matched.includes(n);
                return (
                  <Tap
                    key={n}
                    label={
                      show
                        ? `${friends[friend].picture} ${friends[friend].urdu}`
                        : `Hidden friend ${n + 1}`
                    }
                    onPress={() => flip(n)}
                    disabled={done}
                    style={[
                      s.memoryCard,
                      show && {
                        backgroundColor: done ? "#E3F4E7" : "#FFF",
                        borderColor: done ? "#AFDABD" : "#DCCCEE",
                      },
                    ]}
                  >
                    {show ? (
                      <>
                        <Picture
                          value={friends[friend].picture}
                          size={tileSize}
                        />
                        <TextLabel urdu size={19} color="#657A71">
                          {friends[friend].urdu}
                        </TextLabel>
                        {done && (
                          <View style={s.cornerCheck}>
                            <Icon
                              name="checkmark-circle"
                              color="#66AF8A"
                              size={22}
                            />
                          </View>
                        )}
                      </>
                    ) : (
                      <>
                        <View style={s.pawCircle}>
                          <Icon name="paw" size={36} color="#D9CBEF" />
                        </View>
                        <View style={s.cardStars}>
                          <Icon name="sparkles" size={12} color="#D9CBEF" />
                        </View>
                      </>
                    )}
                  </Tap>
                );
              })}
            </View>
            <Tap
              label="Peek at all the friends"
              onPress={givePeek}
              disabled={peek || open.length === 2}
              style={s.hint}
            >
              <Icon name="eye-outline" size={22} color="#9476B9" />
              <TextLabel size={14} weight="bold" color="#9476B9">
                {peek ? "Hello, little friends!" : "A little peek"}
              </TextLabel>
            </Tap>
          </>
        ) : (
          <>
            <View style={s.instructions}>
              <TextLabel size={22} weight="black" color="#446B5C">
                Find my little twin!
              </TextLabel>
            </View>
            <View style={s.prompt}>
              <View style={s.promptStar}>
                <Icon name="sparkles" size={22} color="#EBC563" />
              </View>
              <Picture value={item.answer} size={128} />
              <TextLabel urdu size={34} color="#547566">
                {item.clue}
              </TextLabel>
              <TextLabel size={13} color="#93A196">
                {item.roman} · {item.english}
              </TextLabel>
            </View>
            <View style={s.choiceRow}>
              {item.options.map((option, n) => (
                <Tap
                  key={`${round}-${n}`}
                  label={`Choose ${option}`}
                  disabled={feedback === "yes"}
                  onPress={() =>
                    setFeedback(option === item.answer ? "yes" : "try")
                  }
                  style={[
                    s.choice,
                    feedback === "yes" &&
                      option === item.answer && {
                        borderColor: "#70BEA0",
                        backgroundColor: "#E0F4E8",
                      },
                  ]}
                >
                  <Picture value={option} size={choiceSize} />
                  {feedback === "yes" && option === item.answer && (
                    <View style={s.cornerCheck}>
                      <Icon name="checkmark-circle" size={24} color="#52A883" />
                    </View>
                  )}
                </Tap>
              ))}
            </View>
          </>
        )}
        <View style={{ marginVertical: 21 }}>
          <SpeechBubble
            mood={
              finished || feedback === "yes"
                ? "celebrating"
                : feedback === "try"
                  ? "gentle"
                  : "curious"
            }
            text={
              finished
                ? "Look at you grow! You found all the friends!"
                : feedback === "yes"
                  ? "Two happy friends! You did it!"
                  : feedback === "try"
                    ? "A lovely try! Let’s look for the same picture."
                    : memory
                      ? "Where are my friends? Let’s find them together!"
                      : "Look at my picture, then tap the one just like it."
            }
          />
        </View>
        {finished ? (
          <Button
            title="My happy star!"
            icon="star"
            color="#E6AE42"
            onPress={() =>
              complete(
                memory ? "game-memory" : "game-match",
                memory ? "Peekaboo pairs" : "Picture pals",
                memory ? 5 : 4,
              )
            }
          />
        ) : !memory && feedback === "yes" ? (
          <Button
            title="Another little friend!"
            icon="arrow-forward"
            color="#5AB394"
            onPress={() => {
              setRound((n) => n + 1);
              setFeedback("none");
            }}
          />
        ) : (
          <View style={s.bottomNote}>
            <Icon name="heart" size={14} color="#CDABB6" />
            <TextLabel size={12} color="#9D9AA1">
              Take your time. I’m right here.
            </TextLabel>
          </View>
        )}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  progress: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 20,
  },
  instructions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginVertical: 16,
  },
  prompt: {
    backgroundColor: "#EDF5E8",
    alignItems: "center",
    borderRadius: 32,
    padding: 19,
    borderWidth: 3,
    borderColor: "#FFF",
    marginBottom: 25,
  },
  promptStar: { position: "absolute", right: 30, top: 27 },
  largePicture: { fontSize: 88, marginBottom: 5 },
  choiceRow: { flexDirection: "row", gap: 10 },
  choice: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#E8ECE2",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#808B78",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  friend: { flexDirection: "row", alignItems: "center", marginVertical: 21 },
  memoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 10,
  },
  memoryCard: {
    width: "30%",
    flexGrow: 1,
    aspectRatio: 0.85,
    borderRadius: 23,
    backgroundColor: "#AC94CF",
    borderWidth: 3,
    borderColor: "#C1AADF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#796291",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.13,
    shadowRadius: 5,
    elevation: 3,
  },
  pawCircle: {
    width: 63,
    height: 63,
    borderRadius: 40,
    backgroundColor: "#9E85C1",
    justifyContent: "center",
    alignItems: "center",
  },
  cardStars: { position: "absolute", top: 9, right: 9 },
  cornerCheck: { position: "absolute", right: 4, bottom: 5 },
  hint: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 18,
    marginTop: 8,
    backgroundColor: "#F0EBF7",
    borderRadius: 20,
  },
  bottomNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 14,
  },
});
