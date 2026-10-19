import React, { useState } from "react";
import { View, StyleSheet, Switch, Share } from "react-native";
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
import Picture from "../components/Picture";
import { stickerArt } from "./GardenScreen";

export function ParentMilestoneCard() {
  const { progress } = useApp();
  return (
    <View testID="parent-milestone-card" style={styles.milestone}>
      <View style={styles.milestoneBrand}>
        <Icon name="leaf" size={13} color={colors.teal} />
        <TextLabel
          size={10}
          weight="extra"
          color={colors.tealDark}
          style={{ letterSpacing: 1.3 }}
        >
          OUR LITTLE URDU ADVENTURE
        </TextLabel>
      </View>
      <TextLabel
        size={29}
        weight="black"
        style={{ textAlign: "center", lineHeight: 36, marginTop: 17 }}
      >
        A little learning,{"\n"}a lot of joy.
      </TextLabel>
      <View style={styles.milestoneArt}>
        <View style={styles.milestoneHalo} />
        <View style={{ position: "absolute", left: 25, top: 14 }}>
          <Icon name="sparkles" size={21} color="#E2B44D" />
        </View>
        <View style={{ position: "absolute", right: 24, top: 41 }}>
          <Icon name="heart" size={17} color={colors.coral} />
        </View>
        <Mascot
          mood={progress.completed.length ? "celebrating" : "happy"}
          size={178}
        />
        <View style={styles.milestoneFlowers}>
          {progress.stickers.slice(0, 5).map((id, i) => (
            <View
              key={id}
              style={{
                transform: [{ rotate: `${(i % 2 ? 1 : -1) * 9}deg` }],
                marginTop: i % 2 ? 7 : 0,
              }}
            >
              <Picture value={stickerArt[id]?.emoji || "🌻"} size={38} />
            </View>
          ))}
          {!progress.stickers.length && (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Icon name="leaf" size={18} color="#91B077" />
              <TextLabel size={12} color="#8DA27D">
                Ready to grow together
              </TextLabel>
            </View>
          )}
        </View>
      </View>
      <View style={styles.milestoneStats}>
        {[
          {
            value: progress.completed.length,
            label: "adventures",
            color: colors.tealDark,
          },
          { value: progress.stars, label: "happy stars", color: "#C0983F" },
          {
            value: progress.stickers.length,
            label: "garden friends",
            color: "#8D79AE",
          },
        ].map((item) => (
          <View key={item.label} style={styles.milestoneStat}>
            <TextLabel size={25} weight="black" color={item.color}>
              {item.value}
            </TextLabel>
            <TextLabel size={10} color={colors.muted}>
              {item.label}
            </TextLabel>
          </View>
        ))}
      </View>
      <TextLabel
        urdu
        size={23}
        color={colors.tealDark}
        style={{ textAlign: "center", marginTop: 15 }}
      >
        شاباش، ننھے دوست!
      </TextLabel>
      <TextLabel
        size={9}
        color={colors.muted}
        style={{ textAlign: "center", marginTop: 7, letterSpacing: 0.8 }}
      >
        URDU LEARNING FOR KIDS
      </TextLabel>
    </View>
  );
}

export default function ParentsScreen() {
  const { progress, updateProgress, navigate, resetProgress, route } = useApp();
  const shareFirst = route.params?.action === "share";
  const [resetOpen, setResetOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const share = async () => {
    try {
      const result = await Share.share({
        title: "A little Urdu adventure",
        message: `A little learning, a lot of joy 🌱\nWe’ve explored ${progress.completed.length} little adventures, earned ${progress.stars} stars and grown a garden with ${progress.stickers.length} friends in Urdu learning for kids.\nLearning Urdu together, one happy little moment at a time. 🧸`,
      });
      if (result.action === Share.sharedAction)
        setNotice("Your progress card text is ready to share.");
    } catch {
      setNotice(
        "Sharing is not available in this preview. On a phone, this button opens the share sheet.",
      );
    }
  };
  const sharePanel = (
    <View style={styles.shareCard}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Picture value="🌱" size={35} />
        <TextLabel size={21} weight="extra" style={{ flex: 1 }}>
          A little proud-parent moment
        </TextLabel>
      </View>
      <TextLabel size={14} color={colors.muted} style={{ lineHeight: 22 }}>
        A little keepsake of real progress. Take a screenshot of the card, or
        share a message with family. No child’s name is included.
      </TextLabel>
      <ParentMilestoneCard />
      <Button title="Share progress" icon="share-outline" onPress={share} />
      <TextLabel size={11} color={colors.muted} style={{ textAlign: "center" }}>
        Opens your phone’s share sheet with text.
      </TextLabel>
    </View>
  );
  return (
    <Screen>
      <View style={styles.content}>
        <ScreenHeader
          title="Hello, grown-up"
          subtitle="LITTLE MOMENTS. LOVELY PROGRESS."
        />
        {shareFirst && sharePanel}
        <View style={styles.welcome}>
          <View style={{ flex: 1 }}>
            <TextLabel size={24} weight="black">
              You’re their favourite teacher.
            </TextLabel>
            <TextLabel
              size={14}
              color={colors.muted}
              style={{ marginTop: 9, lineHeight: 21 }}
            >
              A few playful minutes together can make Urdu feel like home.
            </TextLabel>
          </View>
          <Mascot mood="gentle" size={110} />
        </View>
        <View style={styles.summary}>
          <TextLabel size={18} weight="extra">
            {progress.name}’s little journey
          </TextLabel>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <TextLabel size={30} weight="black" color={colors.teal}>
                {progress.completed.length}
              </TextLabel>
              <TextLabel size={11} color={colors.muted}>
                adventures
              </TextLabel>
            </View>
            <View style={styles.stat}>
              <TextLabel size={30} weight="black" color="#C99732">
                {progress.stars}
              </TextLabel>
              <TextLabel size={11} color={colors.muted}>
                stars earned
              </TextLabel>
            </View>
            <View style={styles.stat}>
              <TextLabel size={30} weight="black" color={colors.purple}>
                {progress.activeDates.length}
              </TextLabel>
              <TextLabel size={11} color={colors.muted}>
                days explored
              </TextLabel>
            </View>
          </View>
          <TextLabel size={12} color={colors.muted}>
            Every completed activity counts once. Replaying is always welcome.
          </TextLabel>
        </View>
        <SectionTitle title="Make it feel just right" />
        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={[styles.settingIcon, { backgroundColor: colors.sky }]}>
              <Icon
                name={
                  progress.sound ? "volume-high-outline" : "volume-mute-outline"
                }
                color={colors.navy}
                size={21}
              />
            </View>
            <View style={{ flex: 1 }}>
              <TextLabel size={16} weight="extra">
                Voice & sound
              </TextLabel>
              <TextLabel size={12} color={colors.muted}>
                Save your audio preference
              </TextLabel>
            </View>
            <Switch
              value={progress.sound}
              onValueChange={(sound) => updateProgress({ sound })}
              accessibilityLabel="Voice and sound preference"
              trackColor={{ false: "#D7DFD9", true: "#94D6CB" }}
              thumbColor={progress.sound ? colors.teal : "#FFFFFF"}
            />
          </View>
          <View style={styles.settingRow}>
            <View
              style={[styles.settingIcon, { backgroundColor: colors.lavender }]}
            >
              <Icon name="sparkles-outline" color={colors.purple} size={21} />
            </View>
            <View style={{ flex: 1 }}>
              <TextLabel size={16} weight="extra">
                Playful motion
              </TextLabel>
              <TextLabel size={12} color={colors.muted}>
                Bounces, bubbles & celebrations
              </TextLabel>
            </View>
            <Switch
              value={progress.motion}
              onValueChange={(motion) => updateProgress({ motion })}
              accessibilityLabel="Playful motion"
              trackColor={{ false: "#D7DFD9", true: "#94D6CB" }}
              thumbColor={progress.motion ? colors.teal : "#FFFFFF"}
            />
          </View>
          <TextLabel size={11} color={colors.muted} style={styles.audioNote}>
            Recorded Urdu narration follows the saved sound preference.
          </TextLabel>
        </View>
        <View style={styles.sessionCard}>
          <View style={styles.sessionTitle}>
            <Icon name="time-outline" color={colors.teal} size={23} />
            <TextLabel size={18} weight="extra">
              A gentle playtime
            </TextLabel>
          </View>
          <TextLabel size={13} color={colors.muted}>
            Choose when Bhalu offers a cosy break.
          </TextLabel>
          <View style={styles.sessionOptions}>
            {[3, 5, 10].map((minutes) => (
              <View key={minutes} style={{ flex: 1 }}>
                <Tap
                  onPress={() => updateProgress({ dailyGoal: minutes })}
                  label={`${minutes} minute session`}
                  style={[
                    styles.minute,
                    progress.dailyGoal === minutes && styles.minuteActive,
                  ]}
                >
                  <TextLabel
                    size={22}
                    weight="black"
                    color={
                      progress.dailyGoal === minutes ? "#FFFFFF" : colors.ink
                    }
                  >
                    {minutes}
                  </TextLabel>
                  <TextLabel
                    size={11}
                    color={
                      progress.dailyGoal === minutes ? "#E6F5EF" : colors.muted
                    }
                  >
                    minutes
                  </TextLabel>
                </Tap>
              </View>
            ))}
          </View>
          <Button
            title="Take a cosy break now"
            icon="moon-outline"
            secondary
            onPress={() => navigate("sleep")}
          />
        </View>
        <Tap
          onPress={() => navigate("profile")}
          label="Edit explorer profile"
          style={styles.linkRow}
        >
          <View
            style={[
              styles.settingIcon,
              { backgroundColor: colors.yellowLight },
            ]}
          >
            <Icon name="person-outline" color="#B18A39" size={21} />
          </View>
          <View style={{ flex: 1 }}>
            <TextLabel size={16} weight="extra">
              Explorer profile
            </TextLabel>
            <TextLabel size={12} color={colors.muted}>
              Change their nickname or picture
            </TextLabel>
          </View>
          <Icon name="chevron-forward" color={colors.muted} size={19} />
        </Tap>
        {!shareFirst && sharePanel}
        {notice !== "" && <SpeechBubble text={notice} mood="gentle" compact />}
        <Tap
          onPress={() => setPrivacyOpen((value) => !value)}
          label="Show local privacy details"
          style={styles.linkRow}
        >
          <View style={[styles.settingIcon, { backgroundColor: colors.mint }]}>
            <Icon
              name="shield-checkmark-outline"
              color={colors.teal}
              size={21}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextLabel size={16} weight="extra">
              A small, private world
            </TextLabel>
            <TextLabel size={12} color={colors.muted}>
              Local progress and parent controls
            </TextLabel>
          </View>
          <Icon
            name={privacyOpen ? "chevron-up" : "chevron-down"}
            color={colors.muted}
            size={19}
          />
        </Tap>
        {privacyOpen && (
          <View style={styles.privacy}>
            <TextLabel
              size={14}
              color={colors.muted}
              style={{ lineHeight: 23 }}
            >
              Privacy Policy (effective 29 September 2026): The app stores the
              nickname, avatar, age range, settings, activity progress and garden
              layout in private storage on this device. This release does not
              send those details to Orbly or create a child account. It does not
              request location, camera, microphone, contacts or advertising-ID
              access. Progress is not synced between devices. The system share
              sheet opens only after a grown-up taps Share progress; the grown-up
              chooses whether and where to send the prepared text, which excludes
              the child’s nickname. Clearing app data or using Reset removes the
              local information. Questions can be sent using the developer
              contact shown on the Google Play listing.
            </TextLabel>
          </View>
        )}
        <Tap
          onPress={() => setTermsOpen((value) => !value)}
          label="Show terms of use"
          style={styles.linkRow}
        >
          <View style={[styles.settingIcon, { backgroundColor: colors.sky }]}>
            <Icon name="document-text-outline" color={colors.navy} size={21} />
          </View>
          <View style={{ flex: 1 }}>
            <TextLabel size={16} weight="extra">
              Terms of use
            </TextLabel>
            <TextLabel size={12} color={colors.muted}>
              Grown-up guidance and acceptable use
            </TextLabel>
          </View>
          <Icon
            name={termsOpen ? "chevron-up" : "chevron-down"}
            color={colors.muted}
            size={19}
          />
        </Tap>
        {termsOpen && (
          <View style={styles.privacy}>
            <TextLabel size={14} color={colors.muted} style={{ lineHeight: 23 }}>
              Terms (effective 29 September 2026): A parent or legal guardian
              must supervise use and accept these terms. The app is an educational
              aid, not a substitute for professional teaching, medical advice or
              emergency services. Use the app lawfully and do not copy, resell,
              reverse engineer or misuse its artwork, audio or software except
              where applicable law permits. Features may change in later releases.
              The app is provided as available, to the extent permitted by law.
              A grown-up may stop use at any time by uninstalling the app and may
              erase local progress from Parent Corner.
            </TextLabel>
          </View>
        )}
        <Tap
          onPress={() => setResetOpen((value) => !value)}
          label="Reset local progress"
          style={styles.resetLink}
        >
          <Icon name="refresh-outline" size={16} color="#B77566" />
          <TextLabel size={13} color="#B77566">
            Reset progress on this device
          </TextLabel>
        </Tap>
        {resetOpen && (
          <View style={styles.resetCard}>
            <TextLabel size={18} weight="extra">
              Start a fresh little journey?
            </TextLabel>
            <TextLabel
              size={13}
              color={colors.muted}
              style={{ lineHeight: 21 }}
            >
              This removes this device’s nickname, earned stars, completed
              adventures, stickers, settings and garden layout. It cannot be
              undone.
            </TextLabel>
            <Button
              title="Keep our little journey"
              icon="heart-outline"
              onPress={() => setResetOpen(false)}
            />
            <Button
              title="Reset everything"
              color="#BF796D"
              icon="refresh-outline"
              onPress={() => {
                setResetOpen(false);
                resetProgress();
              }}
            />
          </View>
        )}
        <TextLabel
          size={11}
          color={colors.muted}
          style={{ textAlign: "center" }}
        >
          Urdu learning for kids · v1.0.2
        </TextLabel>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 650, alignSelf: "center", gap: 24 },
  welcome: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.mint,
    borderRadius: 27,
    padding: 19,
  },
  summary: {
    padding: 21,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 26,
  },
  stats: { flexDirection: "row", paddingTop: 17, paddingBottom: 20 },
  stat: {
    flex: 1,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: colors.line,
  },
  settingsCard: {
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 17,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    minHeight: 85,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  settingIcon: {
    width: 43,
    height: 43,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  audioNote: { paddingVertical: 14, lineHeight: 18 },
  sessionCard: {
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    padding: 20,
    gap: 14,
  },
  sessionTitle: { flexDirection: "row", alignItems: "center", gap: 9 },
  sessionOptions: { flexDirection: "row", gap: 10, marginBottom: 6 },
  minute: {
    paddingVertical: 12,
    borderRadius: 18,
    alignItems: "center",
    backgroundColor: "#F3F5EF",
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  minuteActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 18,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
  },
  shareCard: {
    padding: 21,
    backgroundColor: "#EFF5E7",
    borderRadius: 27,
    gap: 15,
  },
  preview: {
    padding: 19,
    backgroundColor: "#FFFFFFC9",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },
  milestone: {
    width: "100%",
    maxWidth: 410,
    alignSelf: "center",
    padding: 18,
    backgroundColor: "#FFFCF4",
    borderRadius: 26,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#697652",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.09,
    shadowRadius: 16,
  },
  milestoneBrand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  milestoneArt: {
    height: 204,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 9,
  },
  milestoneHalo: {
    position: "absolute",
    top: 15,
    width: 160,
    height: 160,
    borderRadius: 85,
    backgroundColor: "#EDF2D9",
    borderWidth: 10,
    borderColor: "#F5F6E6",
  },
  milestoneFlowers: {
    position: "absolute",
    bottom: 0,
    flexDirection: "row",
    gap: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  milestoneStats: { flexDirection: "row", gap: 7, marginTop: 8 },
  milestoneStat: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECEEE2",
  },
  privacy: {
    padding: 20,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    marginTop: -13,
  },
  resetLink: {
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  resetCard: {
    backgroundColor: colors.pink,
    padding: 21,
    borderRadius: 25,
    gap: 15,
  },
});
