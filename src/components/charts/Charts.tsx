import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useTheme } from '../../theme/theme';

export interface DonutSegment { value: number; color: string }

export function Donut({ segments, size = 150, thickness = 22, children }: { segments: DonutSegment[]; size?: number; thickness?: number; children?: React.ReactNode }) {
  const th = useTheme();
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((s, x) => s + x.value, 0);
  let offset = 0;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={th.fill} strokeWidth={thickness} fill="none" />
          {total > 0 ? segments.map((seg, i) => {
            const len = (seg.value / total) * c;
            const gap = segments.length > 1 ? Math.min(2, len * 0.2) : 0;
            const el = <Circle key={i} cx={size / 2} cy={size / 2} r={r} stroke={seg.color} strokeWidth={thickness} fill="none" strokeDasharray={`${Math.max(0, len - gap)} ${c}`} strokeDashoffset={-offset} />;
            offset += len;
            return el;
          }) : null}
        </G>
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none"><View style={s.center}>{children}</View></View>
    </View>
  );
}

export function ScoreRing({ score, color, size = 120, thickness = 12 }: { score: number; color: string; size?: number; thickness?: number }) {
  const th = useTheme();
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={th.fill} strokeWidth={thickness} fill="none" />
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={thickness} fill="none" strokeLinecap="round" strokeDasharray={`${(Math.max(2, score) / 100) * c} ${c}`} />
        </G>
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none"><View style={s.center}>
        <Text style={{ fontSize: size * 0.3, fontWeight: '800', color: th.label }}>{score}</Text>
        <Text style={{ fontSize: 11, color: th.secondaryLabel, marginTop: -2 }}>/ 100</Text>
      </View></View>
    </View>
  );
}

export interface Bar { label: string; value: number; highlight?: boolean }

export function BarChart({ bars, height = 130, color, format }: { bars: Bar[]; height?: number; color: string; format?: (n: number) => string }) {
  const th = useTheme();
  const max = Math.max(...bars.map((b) => b.value), 0);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: bars.length > 8 ? 4 : 8, height: height + 34 }} accessible accessibilityLabel={bars.map((b) => `${b.label} ${format ? format(b.value) : b.value}`).join(', ')}>
      {bars.map((b, i) => {
        const h = max > 0 ? Math.max(b.value > 0 ? 4 : 0, (b.value / max) * height) : 0;
        return (
          <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: height + 34 }}>
            {b.value > 0 && bars.length <= 8 ? <Text style={{ fontSize: 10, color: th.secondaryLabel, marginBottom: 3 }} numberOfLines={1} adjustsFontSizeToFit>{format ? format(b.value) : b.value}</Text> : null}
            <View style={{ width: '100%', maxWidth: 34, height: h, borderRadius: 6, backgroundColor: b.highlight ? color : `${color}88` }} />
            <Text style={{ fontSize: 10, color: th.secondaryLabel, marginTop: 6, height: 14 }} numberOfLines={1}>{b.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function HBar({ value, max, color, height = 8 }: { value: number; max: number; color: string; height?: number }) {
  const th = useTheme();
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: th.fill, overflow: 'hidden' }}>
      <View style={{ width: `${max > 0 ? Math.max(value > 0 ? 3 : 0, (value / max) * 100) : 0}%`, height, borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

export function StackedBar({ parts, height = 14 }: { parts: { value: number; color: string }[]; height?: number }) {
  const th = useTheme();
  const total = parts.reduce((x, p) => x + p.value, 0);
  return (
    <View style={{ height, borderRadius: height / 2, overflow: 'hidden', flexDirection: 'row', backgroundColor: th.fill }}>
      {total > 0 ? parts.filter((p) => p.value > 0).map((p, i) => <View key={i} style={{ flex: p.value / total, backgroundColor: p.color }} />) : null}
    </View>
  );
}

const s = StyleSheet.create({ center: { flex: 1, alignItems: 'center', justifyContent: 'center' } });
