import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import {
  Screen,
  TextLabel,
  Tap,
  Button,
  Icon,
  SpeechBubble,
} from "../components/ui";
import { useApp } from "../context/AppContext";
import { matchRounds, memoryDeck, memoryFriends } from "../data/learning";
import { gameAudioSources } from "../data/game-audio-sources";
import Picture from "../components/Picture";
import useRecordedGameAudio from "../components/useRecordedGameAudio";
import GameHeader from "../components/GameHeader";
import { appAudio } from "../audio/app-audio";

export default function GameScreen() {
  const { route, complete, progress, back, updateProgress } = useApp();
  const { width, height } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const contentWidth = measuredWidth || Math.min(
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
  const item = matchRounds[round];
  const turnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const peekTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { play: playAudio, stop: stopAudio } = useRecordedGameAudio(
    progress.sound,
  );
  useEffect(
    () => () => {
      if (turnTimer.current) clearTimeout(turnTimer.current);
      if (peekTimer.current) clearTimeout(peekTimer.current);
    },
    [],
  );
  useEffect(() => {
    stopAudio();
    if (turnTimer.current) clearTimeout(turnTimer.current);
    if (peekTimer.current) clearTimeout(peekTimer.current);
    setRound(0);
    setFeedback("none");
    setOpen([]);
    setMatched([]);
    setPeek(false);
  }, [memory, stopAudio]);
  useEffect(() => {
    if (memory) {
      playAudio(gameAudioSources.peekabooPairs.directions);
      return;
    }
    const key = matchRounds[
      round
    ].roman.toLowerCase() as keyof typeof gameAudioSources.picturePals.rounds;
    playAudio(gameAudioSources.picturePals.rounds[key]);
  }, [memory, playAudio, round]);
  const flip = (n: number) => {
    if (peek || open.length === 2 || matched.includes(n) || open.includes(n))
      return;
    const next = [...open, n];
    appAudio.play("memory-flip");
    setOpen(next);
    const friend = memoryFriends[memoryDeck[n]];
    if (next.length === 2) {
      const same = memoryDeck[next[0]] === memoryDeck[next[1]];
      const finalPair = same && matched.length + 2 === memoryDeck.length;
      appAudio.play(same ? finalPair ? "lesson-complete" : "answer-correct" : "try-again");
      setFeedback(same ? "yes" : "try");
      playAudio(
        finalPair
          ? gameAudioSources.peekabooPairs.complete
          : same
            ? gameAudioSources.common.correct
            : gameAudioSources.common.tryAgain,
      );
      turnTimer.current = setTimeout(
        () => {
          if (same) setMatched((old) => [...old, ...next]);
          setOpen([]);
          setFeedback("none");
        },
        same ? 550 : 1200,
      );
    } else {
      playAudio(
        gameAudioSources.peekabooPairs.words[
          friend.id as keyof typeof gameAudioSources.peekabooPairs.words
        ],
      );
    }
  };
  const givePeek = () => {
    if (open.length === 2 || peek) return;
    appAudio.play("hint-reveal");
    if (!progress.sound) updateProgress({ sound: true });
    setPeek(true);
    playAudio(gameAudioSources.peekabooPairs.peek);
    peekTimer.current = setTimeout(() => setPeek(false), 1800);
  };
  const choosePicture = (option: string) => {
    const correct = option === item.answer;
    appAudio.play(correct ? "answer-correct" : "try-again");
    setFeedback(correct ? "yes" : "try");
    playAudio(
      correct
        ? round === matchRounds.length - 1
          ? gameAudioSources.picturePals.complete
          : gameAudioSources.common.correct
        : gameAudioSources.common.tryAgain,
    );
  };
  const finished = memory
    ? matched.length === memoryDeck.length
    : round === matchRounds.length - 1 && feedback === "yes";
  const finishGame = () => {
    stopAudio();
    complete(
      memory ? "game-memory" : "game-match",
      memory ? "Peekaboo pairs" : "Picture pals",
      memory ? 5 : 4,
    );
  };
  return (
    <Screen background={memory ? "#FBF9FF" : "#FFFDFA"}>
      <View
        testID={memory ? "peekaboo-pairs-game" : "picture-pals-game"}
        style={{ width: "100%", maxWidth: 650, alignSelf: "center" }}
        onLayout={(event) => {
          const nextWidth = event.nativeEvent.layout.width;
          if (nextWidth > 0) setMeasuredWidth(nextWidth);
        }}
      >
        <GameHeader
          testID={memory ? "peekaboo-pairs-header" : "picture-pals-header"}
          progressTestID={memory ? "peekaboo-pairs-progress" : "picture-pals-progress"}
          exitTestID={memory ? "peekaboo-pairs-back" : "picture-pals-back"}
          soundTestID={memory ? "peekaboo-pairs-sound" : "picture-pals-sound"}
          hintTestID={memory ? "memory-peek" : "picture-pals-hint"}
          width={contentWidth}
          height={height}
          total={memory ? memoryDeck.length / 2 : matchRounds.length}
          completed={memory ? matched.length / 2 : round + (feedback === "yes" ? 1 : 0)}
          onExit={() => {
            stopAudio();
            back();
          }}
          soundEnabled={progress.sound}
          onSound={() => {
            if (!progress.sound) updateProgress({ sound: true });
            if (memory) {
              playAudio(gameAudioSources.peekabooPairs.directions);
            } else {
              const key = item.roman.toLowerCase() as keyof typeof gameAudioSources.picturePals.rounds;
              playAudio(gameAudioSources.picturePals.rounds[key]);
            }
          }}
          onHint={memory ? givePeek : () => {
            if (!progress.sound) updateProgress({ sound: true });
            const key = item.roman.toLowerCase() as keyof typeof gameAudioSources.picturePals.rounds;
            playAudio(gameAudioSources.picturePals.rounds[key]);
          }}
          hintDisabled={finished || (memory && (peek || open.length === 2))}
          hintActive={memory && peek}
          hintLabel={memory ? "Peek at all the friends" : "Hear the picture clue"}
          soundLabel={memory
            ? progress.sound ? "Hear how to find a pair" : "Enable sound and hear how to find a pair"
            : progress.sound ? "Listen to this word" : "Enable sound and listen to this word"}
        />
        {memory ? (
          <>
            <View style={s.instructions}>
              <Icon name="hand-left" size={20} color="#A28AC8" />
              <TextLabel size={19} weight="extra" color="#725C91">
                Tap two. Find a pair!
              </TextLabel>
            </View>
            <View style={s.memoryGrid}>
              {memoryDeck.map((friendIndex, n) => {
                const friend = memoryFriends[friendIndex];
                const show = peek || open.includes(n) || matched.includes(n);
                const done = matched.includes(n);
                return (
                  <Tap
                    key={n}
                    testID={`memory-card-${n}`}
                    sound={null}
                    label={
                      show
                        ? `${friend.picture} ${friend.urdu}`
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
                        <Picture value={friend.picture} size={tileSize} />
                        <TextLabel urdu size={19} color="#657A71">
                          {friend.urdu}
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
                  testID={`picture-choice-${n}`}
                  sound="memory-flip"
                  label={`Choose ${option}`}
                  disabled={feedback === "yes"}
                  onPress={() => choosePicture(option)}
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
            onPress={finishGame}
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
  bottomNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 14,
  },
});
