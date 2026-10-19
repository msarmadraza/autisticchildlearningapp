export const learningTokens = {
  color: {
    canvasTop: "#FBF8FF",
    canvasMiddle: "#F2FAFF",
    canvasBottom: "#FFF9EC",
    ink: "#121B46",
    secondaryInk: "#48557F",
    purple: "#7026E9",
    purplePressed: "#4E1CB4",
    purpleSoft: "#EEE8FF",
    skySoft: "#DFF3FF",
    line: "#E1D9F4",
    surface: "#FFFFFF",
    success: "#2E7D4F",
    error: "#B4233E",
    quiet: "#E9E5F2",
  },
  spacing: { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32 },
  radius: { control: 14, card: 20, hero: 28, round: 999 },
  size: { touch: 48, heroPhone: 206, cardPhone: 190 },
  breakpoint: {
    narrow: 360,
    tablet: 600,
    desktop: 980,
    largeFontScale: 1.25,
  },
  shadow: { color: "#372460", opacity: 0.12, radius: 12 },
} as const;

