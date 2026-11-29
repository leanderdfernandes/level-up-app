// Hive-kit primitives + the shared motion pieces (ring, bee flight, entrance). Icons: MaterialIcons (Material Symbols glyphs).
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { F, LEVEL_NAMES, useTheme } from './theme';
import { H as HP } from './haptics';

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);        // settle
export const POP = Easing.bezier(0.34, 1.56, 0.64, 1);       // overshoot
export const Icon = ({ name, size = 22, color, style }) => { const c = useTheme(); return <MaterialIcons name={name} size={size} color={color || c.ink} style={style} />; };

export function Txt({ w = 'r', size = 15, color, dim, style, children, ...p }) {
  const c = useTheme();
  return <Text {...p} style={[{ fontFamily: F[w], fontSize: size, lineHeight: Math.round(size * 1.4), color: color || (dim === 2 ? c.ink3 : dim ? c.ink2 : c.ink) }, style]}>{children}</Text>;
}

export function Screen({ children, scroll = true, pad = 16, footer, bg, gap = 12 }) {
  const c = useTheme(), ins = useSafeAreaInsets();
  const body = scroll
    ? <ScrollView contentContainerStyle={{ padding: pad, paddingBottom: 32, gap }} showsVerticalScrollIndicator={false}>{children}</ScrollView>
    : <View style={{ flex: 1, padding: pad, gap }}>{children}</View>;
  return (
    <View style={{ flex: 1, backgroundColor: bg || c.canvas }}>
      {body}
      {footer ? <View style={{ padding: 16, paddingBottom: 16 + ins.bottom, gap: 8, backgroundColor: bg || c.canvas }}>{footer}</View> : null}
    </View>
  );
}

export function Nav({ small, title, back = true, right, onBack, icon = 'arrow-back' }) {
  const c = useTheme(), ins = useSafeAreaInsets();
  const goBack = onBack || (() => (router.canGoBack() ? router.back() : router.replace('/courses')));
  return (
    <View style={{ paddingTop: ins.top + 6, paddingHorizontal: 8, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: c.canvas }}>
      {back ? <Pressable onPress={goBack} hitSlop={8} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={22} /></Pressable> : <View style={{ width: 8 }} />}
      <View style={{ flex: 1 }}>
        {small ? <Txt size={12} dim>{small}</Txt> : null}
        <Txt w="s" size={back ? 18 : 28} style={back ? null : { lineHeight: 36 }}>{title}</Txt>
      </View>
      {right}
    </View>
  );
}

// Pressable that sinks a little under the finger.
export function Press({ onPress, style, children, disabled, haptic, ...p }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = v => Animated.spring(s, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable disabled={disabled} onPressIn={() => to(0.97)} onPressOut={() => to(1)} onPress={e => { haptic && HP[haptic]?.(); onPress?.(e); }} {...p}>
      <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Card({ children, style, onPress, pad = 16, haptic }) {
  const c = useTheme();
  const st = [{ backgroundColor: c.surface, borderRadius: 16, padding: pad, borderWidth: 1, borderColor: c.hair, gap: 8 }, style];
  return onPress ? <Press onPress={onPress} style={st} haptic={haptic}>{children}</Press> : <View style={st}>{children}</View>;
}

// kind: primary (green), outline, quiet
export function Btn({ title, onPress, kind = 'primary', icon, disabled, style, haptic }) {
  const c = useTheme();
  const bg = kind === 'primary' ? (disabled ? c.sunken : c.green) : kind === 'outline' ? c.surface : 'transparent';
  const fg = kind === 'primary' ? (disabled ? c.ink3 : c.onGreen) : kind === 'outline' ? c.ink : c.greenText;
  return (
    <Press disabled={disabled} onPress={onPress} haptic={haptic} style={[{ minHeight: 52, borderRadius: 999, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 20,
      borderWidth: kind === 'outline' ? 1 : 0, borderColor: c.strong }, style]}>
      {icon ? <Icon name={icon} size={20} color={fg} /> : null}
      <Txt w="s" size={16} color={fg}>{title}</Txt>
    </Press>
  );
}

export const Row = ({ children, style, gap = 8 }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
export const Hr = () => { const c = useTheme(); return <View style={{ height: 1, backgroundColor: c.hair }} />; };
export const H = ({ children, right }) => <Row style={{ marginTop: 10, justifyContent: 'space-between' }}><Txt w="s" size={17}>{children}</Txt>{right}</Row>;

export function Pill({ text, tone = 'plain', onPress, center, icon }) {
  const c = useTheme();
  const [bg, fg] = { green: [c.greenZone, c.greenText], honey: [c.dark ? '#3a2f18' : '#fdf5dd', c.dark ? c.honey : c.onHoney], warn: [c.cautionBg, c.caution], plain: [c.sunken, c.ink2], neg: [c.negBg, c.neg], solid: [c.green, c.onGreen] }[tone];
  const v = (
    <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: center ? 'center' : 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      {icon ? <Icon name={icon} size={14} color={tone === 'honey' ? c.honey : fg} /> : null}
      <Txt w="m" size={12} color={fg} style={{ lineHeight: 16 }}>{text}</Txt>
    </View>
  );
  return onPress ? <Pressable onPress={onPress} hitSlop={10}>{v}</Pressable> : v;
}

export function LevelChip({ level, size = 13 }) {
  const c = useTheme();
  if (level >= 4) return <Pill tone="honey" icon="star" text="Mastered" />;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.sunken, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: level ? c.l[level] : 'transparent', borderWidth: 1, borderColor: level ? c.hair : c.strong }} />
      <Txt w="m" size={size - 1} style={{ lineHeight: 16 }}>{level ? LEVEL_NAMES[level] : 'Not enough answers'}</Txt>
    </View>
  );
}

// Course photo (assets/courses) or, for a course without one, a flat tint + subject glyph.
const IMG = { mec: require('../assets/courses/mec.jpg'), ith: require('../assets/courses/ith.jpg') };
export function Cover({ id, glyph = 'precision-manufacturing', height = 84, radius = 12, badge, style }) {
  const c = useTheme();
  return (
    <View style={[{ height, borderRadius: radius, backgroundColor: c.greenZone, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}>
      {IMG[id] ? <Image source={IMG[id]} resizeMode="cover" style={{ position: 'absolute', width: '100%', height: '100%' }} /> : <Icon name={glyph} size={Math.min(56, height * 0.5)} color={c.greenText} />}
      {badge ? <View style={{ position: 'absolute', top: 8, right: 8 }}><Pill text={badge} tone="honey" /></View> : null}
    </View>
  );
}

// A bar that fills when it mounts (native-driven: scaleX from the left edge).
export function Bar({ value, h = 8, delay = 0, color }) {
  const c = useTheme(), a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 700, delay, easing: EASE, useNativeDriver: true }).start(); }, [value]);
  return <View style={{ height: h, borderRadius: h, backgroundColor: c.sunken, overflow: 'hidden' }}>
    <Animated.View style={{ width: `${Math.round(value * 100)}%`, height: h, borderRadius: h, backgroundColor: color || c.green, transformOrigin: 'left', transform: [{ scaleX: a }] }} /></View>;
}

// Class split: [mastered, proficient, developing, emerging, notenough]
export function SplitBar({ v, h = 8 }) {
  const c = useTheme(), tot = v.reduce((a, b) => a + b, 0) || 1, cols = [c.l[4], c.l[3], c.l[2], c.l[1], c.l[0]];
  return <View style={{ flexDirection: 'row', height: h, borderRadius: h, overflow: 'hidden', gap: 2 }}>{v.map((x, i) => x ? <View key={i} style={{ flex: x / tot, backgroundColor: cols[i] }} /> : null)}</View>;
}

export function Seg({ tabs, value, onChange }) {
  const c = useTheme();
  return (
    <Row gap={4} style={{ backgroundColor: c.sunken, borderRadius: 999, padding: 4 }}>
      {tabs.map(t => (
        <Pressable key={t} onPress={() => { if (t !== value) { HP.select(); onChange(t); } }} style={{ flex: 1, minHeight: 38, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: value === t ? c.greenZone : 'transparent' }}>
          <Txt w={value === t ? 's' : 'm'} size={13} dim={value !== t} color={value === t ? c.greenText : undefined}>{t}</Txt>
        </Pressable>
      ))}
    </Row>
  );
}

// Underlined tabs (course Overview · Schedule · Topics · Students).
export function Tabs({ tabs, value, onChange }) {
  const c = useTheme();
  return (
    <Row gap={0} style={{ borderBottomWidth: 1, borderColor: c.hair, paddingHorizontal: 8 }}>
      {tabs.map(t => (
        <Pressable key={t} onPress={() => t !== value && onChange(t)} style={{ paddingHorizontal: 10, paddingTop: 10, paddingBottom: 10, borderBottomWidth: 2, borderColor: value === t ? c.green : 'transparent', marginBottom: -1 }}>
          <Txt w={value === t ? 's' : 'm'} size={15} dim={value !== t}>{t}</Txt>
        </Pressable>
      ))}
    </Row>
  );
}

// Fades + rises in on mount; `delay` staggers lists.
export function Rise({ delay = 0, children, style, dy = 14 }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 420, delay, easing: EASE, useNativeDriver: true }).start(); }, []);
  return <Animated.View renderToHardwareTextureAndroid shouldRasterizeIOS style={[style, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) }] }]}>{children}</Animated.View>;
}

// Ring that closes to `value` (0..1) while the centre counts up to `count`. onClose fires as it lands.
const ACircle = Animated.createAnimatedComponent(Circle);
export function Ring({ value, count, suffix = '', sub, size = 210, stroke = 14, delay = 300, duration = 1200, onClose, tick }) {
  const c = useTheme(), r = (size - stroke) / 2, C = 2 * Math.PI * r;
  const a = useRef(new Animated.Value(0)).current, [n, setN] = useState(0);
  useEffect(() => {
    const id = a.addListener(({ value: v }) => setN(Math.round(v * count)));
    Animated.timing(a, { toValue: 1, duration, delay, easing: Easing.bezier(0.25, 0.1, 0.25, 1), useNativeDriver: false }).start(({ finished }) => finished && onClose?.());
    return () => a.removeListener(id);
  }, []);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.sunken} strokeWidth={stroke} fill="none" />
        <ACircle cx={size / 2} cy={size / 2} r={r} stroke={c.green} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${C} ${C}`}
          strokeDashoffset={a.interpolate({ inputRange: [0, 1], outputRange: [C, C * (1 - value)] })} />
        {tick != null ? <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.ink} strokeWidth={stroke + 8} fill="none" strokeDasharray={`2 ${C}`} strokeDashoffset={-C * tick} /> : null}
      </Svg>
      <Row gap={2} style={{ alignItems: 'flex-end' }}><Txt w="s" size={64} style={{ lineHeight: 72, letterSpacing: -2 }}>{n}</Txt>{suffix ? <Txt w="s" size={22} dim style={{ marginBottom: 12 }}>{suffix}</Txt> : null}</Row>
      {sub ? <Txt size={13} dim style={{ marginTop: -4 }}>{sub}</Txt> : null}
    </View>
  );
}

// The Hive bee flies in along a dotted arc and lands top-right of the headline.
const BEE = require('../assets/bee.png');
export function BeeFlight({ width = 340, height = 110, delay = 150, duration = 1100 }) {
  const c = useTheme(), a = useRef(new Animated.Value(0)).current;
  const N = 22, pts = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return { x: (1 - t) ** 2 * 0 + 2 * (1 - t) * t * (width * 0.5) + t * t * (width - 56), y: (1 - t) ** 2 * (height - 10) + 2 * (1 - t) * t * (-height * 0.35) + t * t * 22 }; });
  useEffect(() => { Animated.timing(a, { toValue: 1, duration, delay, easing: EASE, useNativeDriver: true }).start(); }, []);
  const ins = pts.map((_, i) => i / N);
  return (
    <View style={{ width, height, alignSelf: 'center' }} pointerEvents="none">
      {pts.slice(0, -2).map((p, i) => <Animated.View key={i} style={{ position: 'absolute', left: p.x, top: p.y, width: 5, height: 5, borderRadius: 3, backgroundColor: c.honey,
        opacity: a.interpolate({ inputRange: [Math.max(0, ins[i] - 0.001), ins[i] + 0.04], outputRange: [0, 0.9], extrapolate: 'clamp' }) }} />)}
      <Animated.Image source={BEE} renderToHardwareTextureAndroid style={{ position: 'absolute', width: 56, height: 50, left: -28, top: -25,
        transform: [{ translateX: a.interpolate({ inputRange: ins, outputRange: pts.map(p => p.x + 8) }) }, { translateY: a.interpolate({ inputRange: ins, outputRange: pts.map(p => p.y) }) },
          { rotate: a.interpolate({ inputRange: [0, 0.85, 1], outputRange: ['-18deg', '6deg', '0deg'] }) }, { scale: a.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.6, 1, 1] }) }] }} />
    </View>
  );
}

export { LEVEL_NAMES };
