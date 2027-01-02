import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

const PARTICLES = 16;
const CYCLE = 3000;
const BURSTS = [
  { x: 0.25, y: 0.2, color: '#FFD54A', delay: 300, radius: 90 },
  { x: 0.75, y: 0.28, color: '#FF6B8B', delay: 900, radius: 100 },
  { x: 0.5, y: 0.13, color: '#6CE0FF', delay: 1500, radius: 110 },
  { x: 0.18, y: 0.62, color: '#B8FF8A', delay: 2000, radius: 80 },
  { x: 0.82, y: 0.7, color: '#FFB86B', delay: 2400, radius: 85 },
];

function Burst({ x, y, color, delay, radius }: (typeof BURSTS)[number]) {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(p, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(p, { toValue: 0, duration: 0, useNativeDriver: true }),
      Animated.delay(CYCLE - delay - 1500 > 0 ? CYCLE - delay - 1500 : 0),
    ]));
    loop.start();
    return () => loop.stop();
  }, [p, delay]);

  const dots = useMemo(() => Array.from({ length: PARTICLES }, (_, i) => {
    const a = (i / PARTICLES) * Math.PI * 2;
    return { dx: Math.cos(a) * radius, dy: Math.sin(a) * radius };
  }), [radius]);

  return (
    <View style={[s.burst, { left: `${x * 100}%`, top: `${y * 100}%` }]}>
      {dots.map((d, i) => (
        <Animated.View
          key={i}
          style={[s.dot, {
            backgroundColor: color,
            opacity: p.interpolate({ inputRange: [0, 0.08, 0.7, 1], outputRange: [0, 1, 0.9, 0] }),
            transform: [
              { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, d.dx] }) },
              { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, d.dy + 36] }) },
              { scale: p.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0.4] }) },
            ],
          }]}
        />
      ))}
    </View>
  );
}

export function Fireworks() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      {BURSTS.map((b, i) => <Burst key={i} {...b} />)}
    </View>
  );
}

const s = StyleSheet.create({
  burst: { position: 'absolute', width: 0, height: 0 },
  dot: { position: 'absolute', width: 7, height: 7, borderRadius: 4, marginLeft: -3.5, marginTop: -3.5 },
});
