// The level-up moment, frame for frame from the beat sheet (mocks/v10-demo/audit/levelup-audit.md + native/levelup_gen.py):
// the tick draws large and drops into the "v"; the card shows the OLD levels and holds; then each row changes in front of
// her — old word rolls out, new rolls in, swatch crossfades, bar springs past the step and settles, chip pops, ring pings,
// row washes, caption rises — escalating to the biggest jump last. Tap anywhere on the stage to jump to the settled frame.
import React, { useEffect, useMemo, useRef } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { COURSES, levelOf, topicName, useStore } from '../src/store';
import { useTheme, F, LEVEL_NAMES } from '../src/theme';
import { play } from '../src/haptics';
import { at, EASE, RiseIn } from '../src/motion';
import { Btn, Icon, Txt } from '../src/ui';

const S0 = 1380, GAP = 340;                                  // first row roll + stagger (ms)
const NAME = l => (l === 0 ? 'New' : LEVEL_NAMES[l]);
const STEP = l => [0, 25, 50, 75, 100][l];
const APath = Animated.createAnimatedComponent(Path);
const T = (to, duration, easing) => withTiming(to, { duration, easing });

const TICK_MAX = 4.28; // the tick's largest scale in the level-up beat

export default function LevelUp() {
  const { st } = useStore(), c = useTheme(), ins = useSafeAreaInsets();
  const { c: id = 'mec', mode, rows: rowsParam } = useLocalSearchParams(), revision = mode === 'revision', practice = mode === 'practice';
  const co = st.courses[id], cfg = COURSES[id];
  // Rows: everything that moved today (readiness checks included) + this quiz's topics; biggest jump last.
  const rows = useMemo(() => {
    if (rowsParam) return rowsParam.split(',').map(x => { const [cid, n, from, to] = x.split(':'); return { cid, n: +n, from: +from, to: +to }; }).sort((a, b) => (a.to - a.from) - (b.to - b.from));
    const ns = [...new Set([...Object.keys(co.start).map(Number).filter(n => levelOf(co.s, n) !== co.start[n]), ...cfg.quizTopics])];
    return ns.map(n => ({ cid: id, n, from: co.start[n] ?? 0, to: levelOf(co.s, n) })).sort((a, b) => (a.to - a.from) - (b.to - b.from)).slice(-4);
  }, []);
  const moved = rows.filter(r => r.to > r.from && r.from > 0).length, fresh = rows.filter(r => r.to > 0 && r.from === 0).length;
  const won = rows.some(r => r.to > r.from), endAt = S0 + (rows.length - 1) * GAP + 660;
  const summary = [moved && `${moved} topic${moved > 1 ? 's' : ''} moved up`, fresh && `${fresh} new level${fresh > 1 ? 's' : ''}`].filter(Boolean).join(' · ') || 'Same levels · every answer counts';

  // hero: tick (k-tov 780 linear @60; draw 320 honey @90) and the wordmark halves (280 out @480)
  const draw = useSharedValue(0), sx = useSharedValue(4), sy = useSharedValue(4), ty = useSharedValue(0), wm = useSharedValue(0);
  const stops = useRef([]), rowSkips = useRef([]);
  useEffect(() => {
    draw.value = at(90, 1, 320, EASE.honey);
    const seq = (a, b, cc, d, e) => withDelay(356, withSequence(T(a, 117, EASE.inout), T(b, 149, EASE.out), T(cc, 62, EASE.in), T(d, 78, EASE.out), T(e, 78, EASE.out)));
    sx.value = seq(4.28, 1.3, 1.18, 0.95, 1);     // hold large, swell, drop into the v, squash, recover
    sy.value = seq(4.28, 1.3, 0.8, 1.07, 1);
    ty.value = seq(0, -16, 2, 0, 0);
    wm.value = at(480, 1, 280, EASE.out);
    // haptics on their frames: success at the squash; each chip ping light, the last (biggest) medium; Mastered lands
    const ups = rows.map((r, i) => [r, i]).filter(([r]) => r.to !== r.from);
    const stop = play([[684, 'win'], ...ups.map(([r, i], k) => [S0 + i * GAP + 280, r.to >= 4 ? 'land' : k === ups.length - 1 && ups.length > 1 ? 'rise2' : 'rise1'])]);
    stops.current.push(stop);
    return stop;
  }, []);
  // The tick is DRAWN at its largest size (4.28 x 27.5) and scaled down: scaling a small SVG up rasterises it on Android (pixelated).
  const tickStyle = useAnimatedStyle(() => ({ transform: [{ translateY: ty.value }, { scaleX: sx.value / TICK_MAX }, { scaleY: sy.value / TICK_MAX }] }));
  const drawProps = useAnimatedProps(() => ({ strokeDashoffset: 1 - draw.value }));
  const L = useAnimatedStyle(() => ({ opacity: wm.value, transform: [{ translateX: (1 - wm.value) * 16 }] }));
  const R = useAnimatedStyle(() => ({ opacity: wm.value, transform: [{ translateX: -(1 - wm.value) * 16 }] }));

  const settle = () => {
    stops.current.forEach(f => f());
    [draw, sx, sy, ty, wm].forEach(v => cancelAnimation(v));
    draw.value = 1; sx.value = 1; sy.value = 1; ty.value = 0; wm.value = 1;
    rowSkips.current.forEach(f => f());
  };
  const back = () => router.dismissTo({ pathname: '/course', params: { c: id, tab: 'Schedule' } });
  const next = () => (practice ? back() : router.replace({ pathname: '/result', params: { c: id, ...(revision ? { mode: 'revision' } : {}) } }));
  const brand = c.dark ? c.greenText : '#4f8f5a'; // --brand-green-pressed

  return (
    <View style={{ flex: 1, backgroundColor: c.canvas, paddingTop: ins.top + 8, paddingHorizontal: 16, paddingBottom: ins.bottom + 16 }}>
      <Pressable onPress={back} hitSlop={10} style={{ width: 44, height: 44, justifyContent: 'center', zIndex: 6 }} accessibilityLabel="Close"><Icon name="close" /></Pressable>
      <Pressable onPress={settle} style={{ flex: 1 }} accessible={false}>
        <View style={{ height: 112, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Level-Up">
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            <Animated.Text style={[{ fontFamily: F.s, fontSize: 32, lineHeight: 36, letterSpacing: -0.64, color: brand }, L]}>Le</Animated.Text>
            <View style={{ width: 27.5, height: 27.5, marginBottom: 6, marginHorizontal: -1, zIndex: 3, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={[{ position: 'absolute', width: 27.5 * TICK_MAX, height: 27.5 * TICK_MAX }, tickStyle]}>
              <Svg width="100%" height="100%" viewBox="0 0 18 18" style={{ overflow: 'visible' }}>
                <APath d="M3.4 8.6 L7.67 14.2 L16.3 2" stroke={brand} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="1 1" pathLength={1} animatedProps={drawProps} />
              </Svg>
            </Animated.View></View>
            <Animated.Text style={[{ fontFamily: F.s, fontSize: 32, lineHeight: 36, letterSpacing: -0.64, color: brand }, R]}>el-Up</Animated.Text>
          </View>
        </View>
        <RiseIn delay={600} style={{ alignItems: 'center' }}><Txt w="s" size={28} style={{ lineHeight: 34, letterSpacing: -0.4 }}>{won ? 'Nice work, Riya' : 'Every answer counts'}</Txt></RiseIn>
        <RiseIn delay={680} style={{ alignItems: 'center' }}><Txt dim style={{ marginTop: 6 }}>{revision ? 'Your levels after revision' : practice ? 'Your levels after practice' : `Your levels after ${cfg.session.isToday ? 'today' : cfg.session.label}’s quiz`}</Txt></RiseIn>
        <RiseIn delay={720} style={{ marginTop: 24 }}>
          <View style={{ backgroundColor: c.surface, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 2, overflow: 'hidden', borderWidth: 1, borderColor: c.hair,
            shadowColor: '#000', shadowOpacity: c.dark ? 0 : 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: c.dark ? 0 : 3 }}>
            {rows.map((r, i) => <Row key={r.cid + r.n} r={r} i={i} first={i === 0} skips={rowSkips} revision={revision} />)}
          </View>
        </RiseIn>
        <RiseIn delay={endAt} style={{ alignItems: 'center', marginTop: 18 }}><Txt w="m" size={14} color={c.greenText}>{summary}</Txt></RiseIn>
      </Pressable>
      <RiseIn delay={endAt + 80}><Btn title={practice ? 'Back to schedule' : 'Continue'} onPress={next} /></RiseIn>
    </View>
  );
}

// One row: the old level holds still, then rolls to the new one at S = S0 + i·GAP.
function Row({ r, i, first, skips, revision }) {
  const c = useTheme(), S = S0 + i * GAP, up = r.to !== r.from;
  const w0 = STEP(r.from), w1 = STEP(r.to), over = w1 ? Math.min(100, w1 + 5) : 0;
  const out = useSharedValue(0), inn = useSharedValue(up ? 0 : 1), sw = useSharedValue(up ? 0 : 1), pop = useSharedValue(1), ping = useSharedValue(0),
    wash = useSharedValue(0), cap = useSharedValue(up ? 0 : 1), fill = useSharedValue(over ? (up ? w0 / over : w1 / over) : 0);
  useEffect(() => {
    if (!up) return;
    out.value = at(S, 1, 260, EASE.in);                                    // old word rolls up and out
    inn.value = at(S + 60, 1, 420, EASE.settle);                           // new word rolls in from below
    sw.value = at(S + 80, 1, 240, EASE.out);                               // swatch crossfade
    if (over) fill.value = withDelay(S + 40, withSequence(T(1, 390, EASE.out), T(w1 / over, 210, EASE.inout))); // +5 % by 65 %, settle
    pop.value = withDelay(S + 260, withSequence(T(1.08, 162, EASE.pop), T(1, 198, EASE.out)));       // chip pops to 1.08
    ping.value = at(S + 280, 1, 600, EASE.out);                            // ping ring
    wash.value = withDelay(S + 200, withSequence(T(1, 198, EASE.out), T(0, 702, EASE.out)));         // row wash
    cap.value = at(S + 320, 1, 220, EASE.out);                             // caption rises
    skips.current.push(() => { [out, inn, sw, fill, pop, ping, wash, cap].forEach(v => cancelAnimation(v)); out.value = 1; inn.value = 1; sw.value = 1; fill.value = over ? w1 / over : 0; pop.value = 1; ping.value = 1; wash.value = 0; cap.value = 1; });
  }, []);
  const oldW = useAnimatedStyle(() => ({ opacity: 1 - out.value, transform: [{ translateY: -32 * out.value }] }));
  const newW = useAnimatedStyle(() => ({ opacity: Math.min(1, inn.value / 0.4), transform: [{ translateY: 32 * (1 - inn.value) }] }));
  const swN = useAnimatedStyle(() => ({ opacity: sw.value }));
  const swO = useAnimatedStyle(() => ({ opacity: 1 - sw.value }));
  const chip = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const ring = useAnimatedStyle(() => ({ opacity: ping.value <= 0 || ping.value >= 1 ? 0 : 0.9 * (1 - ping.value), transform: [{ scale: 0.7 + 1.9 * ping.value }] }));
  const washS = useAnimatedStyle(() => ({ opacity: wash.value }));
  const capS = useAnimatedStyle(() => ({ opacity: cap.value, transform: [{ translateY: 8 * (1 - cap.value) }] }));
  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: fill.value }] }));
  const swColor = l => (l >= 4 ? 'transparent' : l ? c.l[l] : c.l[0]);
  const capText = r.to > r.from ? (r.from ? `Up from ${NAME(r.from)}` : 'First level') : r.to ? (revision ? `Holding at ${NAME(r.to)} · back in 3 days` : `Closer to ${NAME(Math.min(3, r.to + 1))}`) : 'Not enough answers yet';
  return (
    <View style={{ paddingTop: 14, paddingBottom: 16, gap: 12, borderTopWidth: first ? 0 : 1, borderColor: c.hair }}>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -14, right: -14, top: 0, bottom: 0, backgroundColor: c.greenZone }, washS]} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt w="m" size={15} style={{ letterSpacing: -0.15 }}>{topicName(r.cid, r.n)}</Txt>
          {revision ? <Txt size={12} dim>{COURSES[r.cid].name}</Txt> : null}
          <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: 4 }, capS]}>
            {r.to > r.from ? <Icon name="arrow-upward" size={14} color={c.greenText} /> : null}
            <Txt w={r.to > r.from ? 'm' : 'r'} size={12} color={r.to > r.from ? c.greenText : c.ink2}>{capText}</Txt>
          </Animated.View>
        </View>
        <Animated.View style={[{ height: 32, borderRadius: 999, backgroundColor: c.sunken, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 9, paddingRight: 11 }, chip]}>
          <View style={{ width: r.to >= 4 ? 16 : 11, height: r.to >= 4 ? 16 : 11, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={[{ position: 'absolute', width: 11, height: 11, borderRadius: 3, backgroundColor: swColor(r.from), borderWidth: 1, borderColor: c.hair }, swO]} />
            <Animated.View style={[{ position: 'absolute', width: 11, height: 11, borderRadius: 3, backgroundColor: swColor(r.to), borderWidth: r.to === 1 ? 1.5 : 1, borderColor: r.to === 1 ? c.greenTint : c.hair }, swN]} />
            {r.to >= 4 ? <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, swN]}><Icon name="star" size={16} color={c.honey} /></Animated.View> : null}
            <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -2, top: -2, width: 15, height: 15, borderRadius: 5, borderWidth: 2, borderColor: c.green }, ring]} />
          </View>
          <View style={{ height: 32, overflow: 'hidden', justifyContent: 'center' }}>
            {up ? <Animated.Text style={[{ position: 'absolute', fontFamily: F.m, fontSize: 13, lineHeight: 32, color: c.ink2 }, oldW]}>{NAME(r.from)}</Animated.Text> : null}
            <Animated.Text style={[{ fontFamily: F.s, fontSize: 13, lineHeight: 32, color: c.ink }, newW]}>{NAME(r.to)}</Animated.Text>
          </View>
        </Animated.View>
      </View>
      {/* bar: today's gain in full green springs past the step and settles; the part before today stays tint */}
      <View style={{ height: 8, borderRadius: 999, backgroundColor: c.l[0], overflow: 'hidden' }}>
        {over ? <Animated.View style={[{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${over}%`, borderRadius: 999, backgroundColor: c.green, transformOrigin: 'left' }, bar]} /> : null}
        {w0 ? <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${w0}%`, borderRadius: 999, backgroundColor: c.greenTint }} /> : null}
        {[25, 50, 75].map(p => <View key={p} style={{ position: 'absolute', left: `${p}%`, marginLeft: -1, top: 0, bottom: 0, width: 2, backgroundColor: c.surface }} />)}
      </View>
    </View>
  );
}
