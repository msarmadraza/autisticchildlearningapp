import React, { useEffect, useState } from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import { useApp } from "../context/AppContext";
import {
  Screen,
  ScreenHeader,
  TextLabel,
  Tap,
  Icon,
  Mascot,
  SpeechBubble,
  Button,
  SectionTitle,
} from "../components/ui";
import { colors } from "../theme";
import { stickerOrder } from "../data/progress";
import Picture from "../components/Picture";
import useStoredRecord from "../context/useStoredRecord";
import StorageRecovery from "../components/StorageRecovery";

export const stickerArt: Record<
  string,
  { emoji: string; name: string; color: string }
> = {
  flower: { emoji: "🌻", name: "Sunny flower", color: "#FFF1CA" },
  butterfly: { emoji: "🦋", name: "Little butterfly", color: "#E1F3F9" },
  sun: { emoji: "☀️", name: "Happy sunshine", color: "#FFF0C0" },
  bird: { emoji: "🐦", name: "Garden bird", color: "#E5F3F0" },
  rainbow: { emoji: "🌈", name: "Little rainbow", color: "#FFE7E4" },
  tree: { emoji: "🌳", name: "Cosy tree", color: "#E7F2D9" },
  bee: { emoji: "🐝", name: "Buzzy bee", color: "#FFF0CB" },
  mushroom: { emoji: "🍄", name: "Tiny mushroom", color: "#FFEAE4" },
  star: { emoji: "⭐", name: "Twinkly star", color: "#F3EAFD" },
  bear: { emoji: "🧸", name: "Bear hug", color: "#FBEBD6" },
};
const storageKey = "urdu-kids-garden-v1";
function decodeSavedGarden(
  raw: string,
  ownedStickers: string[],
): (string | null)[] {
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("Saved garden is unavailable");
  return Array.from({ length: 12 }, (_, i) =>
    typeof parsed[i] === "string" && ownedStickers.includes(parsed[i])
      ? parsed[i]
      : null,
  );
}

export default function GardenScreen() {
  const { progress, navigate } = useApp();
  const { width } = useWindowDimensions();
  const [selected, setSelected] = useState<string | null>(null);
  const saved = useStoredRecord<(string | null)[]>(
    storageKey,
    Array(12).fill(null),
    (raw) => decodeSavedGarden(raw, progress.stickers),
  );
  const placements = saved.value;
  const setPlacements = saved.setValue;
  const [hint, setHint] = useState("A little learning makes your garden grow!");
  useEffect(() => {
    if (saved.saveError)
      setHint("Your garden is here for this visit. Saving is unavailable.");
  }, [saved.saveError]);
  const pick = (id: string) => {
    if (saved.status !== "ready") return;
    if (!progress.stickers.includes(id)) {
      setHint("Finish a new little adventure to find another garden friend!");
      setSelected(null);
      return;
    }
    setSelected(id);
    setHint(`${stickerArt[id].name}! Tap a little circle to choose its home.`);
  };
  const place = (index: number) => {
    if (saved.status !== "ready") return;
    if (!selected) {
      if (placements[index]) pick(placements[index]!);
      else setHint("Pick a garden friend below, then tap a little circle!");
      return;
    }
    setPlacements((old) =>
      old.map((item, i) =>
        i === index ? selected : item === selected ? null : item,
      ),
    );
    setHint("Oh, lovely! Your garden is yours to make.");
    setSelected(null);
  };
  const stickerSize = width < 360 ? 51 : 59;
  return (
    <Screen>
      <View style={styles.content}>
        <ScreenHeader
          title="My little garden"
          subtitle="A HAPPY PLACE YOU GROW"
          right={
            <Tap
              onPress={() => navigate("parents", { action: "share" })}
              label="Share with a grown-up"
              style={styles.share}
            >
              <Icon name="share-outline" color={colors.tealDark} size={21} />
            </Tap>
          }
        />
        {saved.status !== "ready" ? (
          <StorageRecovery
            garden
            loading={saved.status === "loading"}
            onRetry={() => {
              void saved.retry();
            }}
          />
        ) : (
          <>
            <SpeechBubble
              text={hint}
              mood={selected ? "curious" : "happy"}
              compact
            />
            <View style={styles.garden}>
              <View style={styles.cloud} />
              <View
                style={[
                  styles.cloud,
                  { top: 47, right: 25, left: undefined, width: 69 },
                ]}
              />
              <View style={styles.sun}>
                <Picture value="☀️" size={42} />
              </View>
              <View style={styles.gardenLabel}>
                <Icon name="leaf" color={colors.tealDark} size={13} />
                <TextLabel size={12} weight="extra" color={colors.tealDark}>
                  {progress.name}’s garden
                </TextLabel>
              </View>
              <View style={styles.hill} />
              <View style={styles.grass} />
              <View style={styles.plots}>
                {placements.map((id, index) => (
                  <View key={index} style={styles.plotWrap}>
                    <Tap
                      onPress={() => place(index)}
                      label={
                        id
                          ? `${stickerArt[id]?.name || "Sticker"}. Tap to move.`
                          : `Garden spot ${index + 1}`
                      }
                      style={[
                        styles.plot,
                        selected && styles.plotReady,
                        id && styles.plotFilled,
                      ]}
                    >
                      {id ? (
                        <Picture
                          value={stickerArt[id]?.emoji || "🌻"}
                          size={48}
                        />
                      ) : (
                        <TextLabel size={36}>{selected ? "+" : "·"}</TextLabel>
                      )}
                    </Tap>
                  </View>
                ))}
              </View>
              <View style={styles.bear}>
                <Mascot mood="happy" size={99} />
              </View>
              <View style={styles.flower}>
                <Picture value="🌻" size={34} />
              </View>
              <View style={styles.flower2}>
                <Icon name="leaf" color="#7A9F65" size={26} />
              </View>
            </View>
            <View style={styles.earned}>
              <View style={styles.star}>
                <Icon name="star" color="#D99A26" size={22} />
              </View>
              <View style={{ flex: 1 }}>
                <TextLabel size={17} weight="extra">
                  {progress.stickers.length
                    ? `${progress.stickers.length} little garden friends`
                    : "Your first friend is waiting"}
                </TextLabel>
                <TextLabel size={12} color={colors.muted}>
                  {progress.stickers.length
                    ? "Tap a friend, then give it a home above."
                    : "Complete an adventure to earn a sunny flower."}
                </TextLabel>
              </View>
            </View>
            <SectionTitle title="Your sticker basket" />
            <View style={styles.stickers}>
              {stickerOrder.map((id) => {
                const owned = progress.stickers.includes(id);
                const art = stickerArt[id];
                return (
                  <View key={id} style={styles.stickerWrap}>
                    <Tap
                      onPress={() => pick(id)}
                      label={
                        owned
                          ? `Choose ${art.name}`
                          : `${art.name}, finish a new adventure to unlock`
                      }
                      style={[
                        styles.sticker,
                        {
                          width: stickerSize,
                          height: stickerSize,
                          backgroundColor: owned ? art.color : "#F2F2EA",
                          borderColor:
                            selected === id ? colors.teal : "transparent",
                          opacity: owned ? 1 : 0.55,
                        },
                      ]}
                    >
                      <Picture value={art.emoji} size={stickerSize - 12} />
                      {!owned && (
                        <View style={styles.lock}>
                          <Icon
                            name="lock-closed"
                            size={10}
                            color={colors.muted}
                          />
                        </View>
                      )}
                      {owned && placements.includes(id) && (
                        <View
                          style={[
                            styles.lock,
                            { backgroundColor: colors.teal },
                          ]}
                        >
                          <Icon name="checkmark" size={11} color="white" />
                        </View>
                      )}
                    </Tap>
                  </View>
                );
              })}
            </View>
            {!progress.stickers.length && (
              <Button
                title="Let’s grow something!"
                icon="leaf"
                onPress={() => navigate("learn")}
              />
            )}
            {selected && (
              <Button
                title="Put it back in my basket"
                secondary
                icon="basket-outline"
                onPress={() => {
                  setPlacements((old) =>
                    old.map((item) => (item === selected ? null : item)),
                  );
                  setSelected(null);
                  setHint("Back in the basket! Pick another friend.");
                }}
              />
            )}
            <View style={styles.note}>
              <Icon name="heart" size={16} color={colors.coral} />
              <TextLabel size={12} color={colors.muted} style={{ flex: 1 }}>
                Every little adventure earns something lovely. No rush, no lost
                rewards.
              </TextLabel>
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 650, alignSelf: "center", gap: 23 },
  share: {
    width: 46,
    height: 46,
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  garden: {
    height: 341,
    borderRadius: 30,
    overflow: "hidden",
    backgroundColor: "#DFF2EF",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    position: "relative",
  },
  cloud: {
    position: "absolute",
    width: 85,
    height: 22,
    backgroundColor: "#FFFFFFBA",
    borderRadius: 30,
    top: 31,
    left: 29,
  },
  sun: { position: "absolute", right: 30, top: 21 },
  gardenLabel: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    position: "absolute",
    top: 83,
    alignSelf: "center",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#FFFFFFD9",
  },
  hill: {
    position: "absolute",
    left: -48,
    right: -45,
    bottom: -70,
    height: 290,
    backgroundColor: "#C5DFAA",
    borderTopLeftRadius: 250,
    borderTopRightRadius: 240,
    transform: [{ rotate: "-5deg" }],
  },
  grass: {
    position: "absolute",
    left: -25,
    right: -60,
    bottom: -67,
    height: 234,
    backgroundColor: "#DEEBBE",
    borderTopLeftRadius: 220,
    borderTopRightRadius: 270,
    transform: [{ rotate: "6deg" }],
  },
  plots: {
    position: "absolute",
    left: 14,
    right: 14,
    top: 120,
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 2,
  },
  plotWrap: { width: "25%", alignItems: "center" },
  plot: {
    width: 55,
    height: 55,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: "#93B0805C",
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF20",
  },
  plotReady: { borderColor: colors.teal, backgroundColor: "#FFFFFF50" },
  plotFilled: {
    borderColor: "transparent",
    backgroundColor: "transparent",
    borderStyle: "solid",
  },
  bear: { position: "absolute", bottom: -19, left: -12 },
  flower: { position: "absolute", right: 16, bottom: 9 },
  flower2: { position: "absolute", right: 53, bottom: 2 },
  earned: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    borderRadius: 23,
  },
  star: {
    backgroundColor: colors.yellowLight,
    width: 45,
    height: 45,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  stickers: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 12,
    marginTop: -9,
  },
  stickerWrap: { width: "20%", alignItems: "center" },
  sticker: {
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 2.5,
  },
  lock: {
    position: "absolute",
    bottom: -3,
    right: -3,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  note: {
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    paddingHorizontal: 6,
  },
});
