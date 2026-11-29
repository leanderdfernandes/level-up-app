// Motion kit for the hero moments, on Reanimated (UI thread). Curves are the design system's exact easings
// (mocks/v10-demo canvas kit: --ease-*); durations come from the boards' keyframes.
import React, { useEffect } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useTheme, F } from './theme';
import { Txt } from './ui';

export const EASE = {
  honey: Easing.bezier(0.55, 0, 0.15, 1),
  in: Easing.bezier(0.4, 0, 1, 1),
  inout: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.22, 1, 0.36, 1),
  pop: Easing.bezier(0.2, 1.6, 0.4, 1),
  settle: Easing.bezier(0.32, 1.25, 0.5, 1),
  spring: Easing.bezier(0.34, 1.56, 0.64, 1),
};
export const at = (ms, to, dur, ease = EASE.out, cb) => withDelay(ms, withTiming(to, { duration: dur, easing: ease }, cb));

// k-rise: opacity 0 → 1, translateY 8 → 0, ease-settle 360 (the kit's .a-rise)
export function RiseIn({ delay = 0, dur = 360, dy = 8, children, style }) {
  const v = useSharedValue(0);
  useEffect(() => { v.value = at(delay, 1, dur, EASE.settle); }, []);
  const a = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value * 1.6), transform: [{ translateY: (1 - v.value) * dy }] }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}
// k-pop: opacity 0 → 1, scale .4 → 1, ease-pop 640 (--dur-moment)
export function PopIn({ delay = 0, dur = 640, from = 0.4, children, style }) {
  const v = useSharedValue(0);
  useEffect(() => { v.value = at(delay, 1, dur, EASE.pop); }, []);
  const a = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value * 2), transform: [{ scale: from + (1 - from) * v.value }] }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

// A number that counts on the UI thread (no React re-render per frame).
const ATextInput = Animated.createAnimatedComponent(TextInput);
export function CountUp({ from = 0, to, delay = 0, dur = 900, ease = EASE.out, style }) {
  const v = useSharedValue(from);
  useEffect(() => { v.value = at(delay, to, dur, ease); }, [to]);
  const props = useAnimatedProps(() => ({ text: String(Math.round(v.value)), defaultValue: String(from) }));
  // Web only: react-native-web draws a TextInput ~850px wide, pushing the number out of the ring. Size it to the final digits.
  const w = Math.ceil(String(Math.max(from, to)).length * (StyleSheet.flatten(style)?.fontSize ?? 16) * 0.66);
  return <ATextInput editable={false} underlineColorAndroid="transparent" animatedProps={props} defaultValue={String(from)} style={[{ padding: 0, margin: 0 }, Platform.OS === 'web' && { width: w, textAlign: 'center' }, style]} />;
}

// Ring that draws to `value` (0..1) with the honey curve while its centre counts up (the boards' k-ring2 + k-count).
const ACircle = Animated.createAnimatedComponent(Circle);
export function Ring({ value, count, suffix = '', sub, size = 200, stroke = 14, delay = 200, duration = 1100, countDur = 900, tick, onClose }) {
  const c = useTheme(), r = (size - stroke) / 2, C = 2 * Math.PI * r, p = useSharedValue(0);
  useEffect(() => {
    p.value = at(delay, value, duration, EASE.honey);
    const t = onClose ? setTimeout(onClose, delay + duration) : null; // haptic lands as the ring closes
    return () => t && clearTimeout(t);
  }, []);
  const arc = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - p.value) }));
  const big = size >= 180 ? 64 : 52;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.sunken} strokeWidth={stroke} fill="none" />
        <ACircle cx={size / 2} cy={size / 2} r={r} stroke={c.green} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${C} ${C}`} animatedProps={arc} />
        {tick != null ? <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.ink} strokeWidth={stroke + 8} fill="none" strokeDasharray={`2 ${C}`} strokeDashoffset={-C * tick} /> : null}
      </Svg>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <CountUp to={count} delay={delay} dur={countDur} style={{ fontFamily: F.s, fontSize: big, color: c.ink, letterSpacing: -2, lineHeight: big * 1.12, includeFontPadding: false }} />
        {suffix ? <Txt w="s" size={24} dim>{suffix}</Txt> : null}
      </View>
      {sub ? <Txt size={13} dim style={{ marginTop: -2 }}>{sub}</Txt> : null}
    </View>
  );
}
