import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";

const COLORS = ["#00BCD4", "#F59E0B", "#22C55E", "#EC4899", "#3B82F6", "#A855F7", "#FACC15"];
const COUNT = 28;
const DURATION = 1500;

interface Piece {
  dx: number;
  rise: number;
  fall: number;
  spin: number;
  color: string;
  w: number;
  h: number;
  delay: number;
  round: boolean;
}

function makePieces(): Piece[] {
  return Array.from({ length: COUNT }, (_, i) => {
    const angle = (i / COUNT) * Math.PI * 2 + Math.random() * 0.4;
    return {
      dx: Math.cos(angle) * (60 + Math.random() * 110),
      rise: 50 + Math.random() * 90,
      fall: 60 + Math.random() * 120,
      spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540),
      color: COLORS[i % COLORS.length],
      w: 6 + Math.random() * 5,
      h: 8 + Math.random() * 8,
      delay: Math.random() * 120,
      round: Math.random() > 0.7,
    };
  });
}

/**
 * To'g'ri javobda konfetti portlashi. `burst` har safar oshganda yangi portlash boshlanadi
 * (0 bo'lsa hech narsa ko'rsatilmaydi). Ota konteynerning markazidan otiladi, bosishlarga xalaqit bermaydi.
 */
export function Confetti({ burst }: { burst: number }) {
  if (burst <= 0) return null;
  return <Burst key={burst} />;
}

function Burst() {
  const pieces = useMemo(makePieces, []);
  const progress = useRef(pieces.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const useNativeDriver = Platform.OS !== "web";
    Animated.parallel(
      progress.map((v, i) =>
        Animated.timing(v, {
          toValue: 1,
          duration: DURATION,
          delay: pieces[i].delay,
          easing: Easing.out(Easing.quad),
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
                width: p.w,
                height: p.round ? p.w : p.h,
                borderRadius: p.round ? p.w / 2 : 2,
                backgroundColor: p.color,
                opacity: v.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }),
                transform: [
                  { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] }) },
                  { translateY: v.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, -p.rise, p.fall] }) },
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
  layer: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 0,
    height: 0,
    overflow: "visible",
    zIndex: 20,
    elevation: 20,
  },
  piece: { position: "absolute" },
});
