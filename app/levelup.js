// The level-up moment (mocks/v10-demo/audit/levelup-audit.md beat sheet). Old levels show first and hold still,
// then each row changes in front of her: word rolls, swatch crossfades, bar springs a step, chip pops (rising haptics).
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { COURSES, levelOf, topicName, useStore } from '../src/store';
import { useTheme, F, LEVEL_NAMES } from '../src/theme';
import { play } from '../src/haptics';
import { Btn, EASE, Icon, POP, Row, Txt } from '../src/ui';

const S0 = 1380, GAP = 340;
const NAME = l => (l === 0 ? 'New' : LEVEL_NAMES[l]);
const APath = Animated.createAnimatedComponent(Path);
const t = (v, to, duration, delay, easing = EASE, native = true) => Animated.timing(v, { toValue: to, duration, delay, easing, useNativeDriver: native });

export default function LevelUp() {
  const { st } = useStore(), c = useTheme(), ins = useSafeAreaInsets(), { c: id = 'mec', mode, rows: rowsParam } = useLocalSearchParams(), revision = mode === 'revision';
  const co = st.courses[id], cfg = COURSES[id];
  // Rows: every topic that moved since the start of the day (warm-up included), then the quiz topics; biggest jump last.
  const rows = useMemo(() => {
    if (rowsParam) return rowsParam.split(',').map(x => { const [cid, n, from, to] = x.split(':'); return { cid, n: +n, from: +from, to: +to }; }).sort((a, b) => (a.to - a.from) - (b.to - b.from));
    const ns = [...new Set([...Object.keys(co.start).map(Number).filter(n => levelOf(co.s, n) !== co.start[n]), ...cfg.quizTopics])];
    return ns.map(n => ({ n, from: co.start[n] ?? 0, to: levelOf(co.s, n) })).sort((a, b) => (a.to - a.from) - (b.to - b.from)).slice(-4);
  }, []);
  const moved = rows.filter(r => r.to > r.from && r.from > 0).length, fresh = rows.filter(r => r.to > 0 && r.from === 0).length;
  const summary = [moved && `${moved} topic${moved > 1 ? 's' : ''} moved up`, fresh && `${fresh} new level${fresh > 1 ? 's' : ''}`].filter(Boolean).join(' · ') || 'Every answer counts';

  const tick = useRef(new Animated.Value(0)).current, sq = useRef(new Animated.Value(0)).current, word = useRef(new Animated.Value(0)).current;
  const head = useRef(new Animated.Value(0)).current, card = useRef(new Animated.Value(0)).current, end = useRef(new Animated.Value(0)).current;
  const rv = useRef(rows.map(() => ({ out: new Animated.Value(0), in: new Animated.Value(0), bar: new Animated.Value(0), pop: new Animated.Value(0), wash: new Animated.Value(0) }))).current;

  useEffect(() => {
    Animated.parallel([
      t(tick, 1, 320, 90, Easing.bezier(0.65, 0, 0.35, 1), false),                         // tick draws
      Animated.sequence([Animated.delay(600), t(sq, 1, 120, 0, Easing.in(Easing.quad)), t(sq, 2, 260, 0, POP)]), // drops into the v, squashes
      t(word, 1, 280, 480),
      t(head, 1, 480, 600),
      t(card, 1, 360, 720),
      ...rv.flatMap((r, i) => { const S = S0 + i * GAP, up = rows[i].to !== rows[i].from; return up ? [
        t(r.out, 1, 260, S, Easing.in(Easing.quad)),
        t(r.in, 1, 420, S + 60, POP),
        t(r.bar, 1, 600, S + 40, Easing.bezier(0.2, 0.9, 0.3, 1.05)),
        Animated.sequence([Animated.delay(S + 260), t(r.pop, 1, 180, 0, POP), t(r.pop, 0, 220, 0)]),
        Animated.sequence([Animated.delay(S), t(r.wash, 1, 200, 0, EASE), t(r.wash, 0, 700, 300, EASE)]),
      ] : []; }),
      t(end, 1, 360, S0 + rows.length * GAP + 300),
    ]).start();
    const ups = rows.map((r, i) => [r, i]).filter(([r]) => r.to !== r.from);
    return play([[720, 'win'], ...ups.slice(-3).map(([, i], k, arr) => [S0 + i * GAP + 260 + 180, rows[i].to >= 4 ? 'land' : ['rise1', 'rise2', 'rise3'][k + 3 - arr.length]])]); // each on its frame: tick squash, then each chip's peak
  }, []);

  const pct = l => [0, 25, 50, 75, 100][l];
  const back = () => router.dismissTo({ pathname: '/course', params: { c: id, tab: 'Schedule' } });
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas, paddingTop: ins.top + 8, paddingHorizontal: 16, paddingBottom: ins.bottom + 16 }}>
      <Pressable onPress={back} hitSlop={10} style={{ width: 44, height: 44, justifyContent: 'center' }}><Icon name="close" /></Pressable>
      {/* wordmark: Le ✓ el-Up */}
      <View style={{ height: 96, alignItems: 'center', justifyContent: 'center' }}>
        <Row gap={0}>
          <Animated.Text style={{ fontFamily: F.s, fontSize: 30, color: c.green, opacity: word, transform: [{ translateX: word.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>Le</Animated.Text>
          <Animated.View style={{ width: 30, height: 30, marginHorizontal: -1, transform: [
            { translateY: sq.interpolate({ inputRange: [0, 1, 2], outputRange: [-26, 2, 0] }) },
            { scale: sq.interpolate({ inputRange: [0, 1, 2], outputRange: [2.2, 1, 1] }) },
            { scaleY: sq.interpolate({ inputRange: [0, 1, 1.3, 2], outputRange: [1, 0.72, 1.08, 1] }) }] }}>
            <Svg width={30} height={30} viewBox="0 0 30 30"><APath d="M5 15 L12 23 L26 6" stroke={c.green} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" fill="none"
              strokeDasharray="34 34" strokeDashoffset={tick.interpolate({ inputRange: [0, 1], outputRange: [34, 0] })} /></Svg>
          </Animated.View>
          <Animated.Text style={{ fontFamily: F.s, fontSize: 30, color: c.green, opacity: word, transform: [{ translateX: word.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }] }}>el-Up</Animated.Text>
        </Row>
      </View>
      <Animated.View renderToHardwareTextureAndroid style={{ alignItems: 'center', opacity: head, transform: [{ translateY: head.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
        <Txt w="s" size={28} style={{ lineHeight: 34 }}>{rows.some(r => r.to > r.from) ? 'Nice work, Riya' : 'Keep going, Riya'}</Txt>
        <Txt dim style={{ marginTop: 4 }}>{revision ? 'Your levels after revision' : `Your levels after ${cfg.session.isToday ? 'today' : cfg.session.label}’s quiz`}</Txt>
      </Animated.View>

      <Animated.View renderToHardwareTextureAndroid style={{ marginTop: 24, backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.hair, paddingHorizontal: 14, overflow: 'hidden',
        opacity: card, transform: [{ translateY: card.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
        {rows.map((r, i) => {
          const v = rv[i], up = r.to !== r.from, cap = r.to > r.from ? (r.from ? `Up from ${NAME(r.from)}` : 'First level') : r.to ? `Holding at ${NAME(r.to)}` : 'Not enough answers yet';
          return (
            <View key={r.n} style={{ paddingVertical: 14, gap: 12, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}>
              <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -14, right: -14, top: 0, bottom: 0, backgroundColor: c.greenZone, opacity: v.wash }} />
              <Row gap={10}>
                <View style={{ flex: 1 }}>
                  <Txt w="m" size={15}>{topicName(r.cid || id, r.n)}</Txt>{revision ? <Txt size={12} dim>{COURSES[r.cid].name}</Txt> : null}
                  <Animated.View style={{ opacity: up ? v.in : 1, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    {r.to > r.from ? <Icon name="arrow-upward" size={13} color={c.greenText} /> : null}
                    <Txt w="m" size={12} color={r.to > r.from ? c.greenText : c.ink2}>{cap}</Txt>
                  </Animated.View>
                </View>
                <Animated.View style={{ height: 32, borderRadius: 999, backgroundColor: c.sunken, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 9, paddingRight: 11, overflow: 'hidden', transform: [{ scale: v.pop.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }] }}>
                  <View style={{ width: 11, height: 11 }}>
                    <View style={{ position: 'absolute', width: 11, height: 11, borderRadius: 3, backgroundColor: r.from ? c.l[r.from] : c.sunken, borderWidth: r.from ? 0 : 1, borderColor: c.strong }} />
                    <Animated.View style={{ position: 'absolute', width: 11, height: 11, borderRadius: 3, backgroundColor: r.to >= 4 ? 'transparent' : r.to ? c.l[r.to] : c.sunken, opacity: up ? v.in : 1 }} />
                    {r.to >= 4 ? <Animated.View style={{ position: 'absolute', left: -3, top: -3, opacity: up ? v.in : 1 }}><Icon name="star" size={17} color={c.honey} /></Animated.View> : null}
                  </View>
                  <View style={{ height: 32, justifyContent: 'center' }}>
                    {up ? <Animated.Text style={{ position: 'absolute', fontFamily: F.m, fontSize: 13, color: c.ink2, opacity: v.out.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), transform: [{ translateY: v.out.interpolate({ inputRange: [0, 1], outputRange: [0, -24] }) }] }}>{NAME(r.from)}</Animated.Text> : null}
                    <Animated.Text style={{ fontFamily: F.s, fontSize: 13, color: c.ink, opacity: up ? v.in : 1, transform: [{ translateY: up ? v.in.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) : 0 }] }}>{NAME(r.to)}</Animated.Text>
                  </View>
                </Animated.View>
              </Row>
              <View style={{ height: 8, flexDirection: 'row', gap: 2, borderRadius: 999, overflow: 'hidden' }}>
                {[0, 1, 2, 3].map(k => <View key={k} style={{ flex: 1, backgroundColor: r.to === 0 ? c.sunken : c.sunken }} />)}
                <Animated.View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: r.to >= 3 ? c.green : r.to ? c.greenTint : 'transparent',
                  width: `${pct(r.to)}%`, transformOrigin: 'left', transform: [{ scaleX: up && r.to ? v.bar.interpolate({ inputRange: [0, 1], outputRange: [pct(r.from) / pct(r.to), 1] }) : 1 }] }} />
                {[1, 2, 3].map(k => <View key={k} style={{ position: 'absolute', left: `${k * 25}%`, top: 0, bottom: 0, width: 2, backgroundColor: c.surface }} />)}
              </View>
            </View>
          );
        })}
      </Animated.View>
      <Animated.View style={{ flex: 1, justifyContent: 'space-between', opacity: end, transform: [{ translateY: end.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
        <Txt w="m" color={c.greenText} style={{ textAlign: 'center', marginTop: 18 }}>{summary}</Txt>
        <Btn title="Continue" onPress={() => router.replace({ pathname: '/result', params: { c: id, ...(revision ? { mode: 'revision' } : {}) } })} />
      </Animated.View>
    </View>
  );
}
