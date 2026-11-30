import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from "react-native";

const COLORS = ["#00BCD4", "#F59E0B", "#22C55E", "#EC4899", "#3B82F6", "#A855F7", "#FACC15", "#EF4444"];
const COUNT = 90;

interface Piece {
  x: number;
  startY: number;
  endY: number;
  sway: number;
  spin: number;
  color: string;
  w: number;
  h: number;
  delay: number;
  duration: number;
  round: boolean;
}

function makePieces(width: number, height: number): Piece[] {
  return Array.from({ length: COUNT }, (_, i) => ({
    x: Math.random() * width,
    startY: -20 - Math.random() * height * 0.35,
    endY: height + 40,
    sway: (Math.random() - 0.5) * 120,
    spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 720),
    color: COLORS[i % COLORS.length],
    w: 7 + Math.random() * 6,
    h: 10 + Math.random() * 9,
    delay: Math.random() * 500,
    duration: 2200 + Math.random() * 1300,
    round: Math.random() > 0.75,
  }));
}

const ConfettiContext = createContext<() => void>(() => {});

/** To'g'ri javobda butun ekran bo'ylab konfetti yog'diradi: `const celebrate = useConfetti(); celebrate();` */
export function useConfetti() {
  return useContext(ConfettiContext);
}

export function ConfettiProvider({ children }: { children: React.ReactNode }) {
  const [burst, setBurst] = useState(0);
  const celebrate = useCallback(() => setBurst((b) => b + 1), []);
  return (
    <ConfettiContext.Provider value={celebrate}>
      {children}
      {burst > 0 && <Rain key={burst} />}
    </ConfettiContext.Provider>
  );
}

function Rain() {
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(() => makePieces(width, height), [width, height]);
  const progress = useRef(pieces.map(() => new Animated.Value(0))).current;

  React.useEffect(() => {
    const useNativeDriver = Platform.OS !== "web";
    Animated.parallel(
      progress.map((v, i) =>
        Animated.timing(v, {
          toValue: 1,
          duration: pieces[i].duration,
          delay: pieces[i].delay,
          easing: Easing.in(Easing.quad),
          useNativeDriver,
        })
      )
    ).start();
  }, [pieces, progress]);

  return (
    <View pointerEvents="none" style={styles.layer}>
      {pieces.map((p, i) => {
        const v = progress[i];
        return (
          <Animated.View
            key={i}
            style={[
              styles.piece,
              {
                left: p.x,
                top: 0,
                width: p.w,
                height: p.round ? p.w : p.h,
                borderRadius: p.round ? p.w / 2 : 2,
                backgroundColor: p.color,
                opacity: v.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
                transform: [
                  { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [p.startY, p.endY] }) },
                  { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, p.sway, 0, -p.sway, 0] }) },
                  { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${p.spin}deg`] }) },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000, elevation: 1000, overflow: "hidden" },
  piece: { position: "absolute" },
});
