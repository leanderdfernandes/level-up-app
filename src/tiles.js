// Student gamification (round 10b): course stat grid, Topics hero + star shelf + Path/Tiles. Counts come from the engine state.
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { router } from 'expo-router';
import { E, bank, current, dayLabel, levelOf, topicName } from './store';
import { useTheme, LEVEL_NAMES } from './theme';
import { H as HP } from './haptics';
import { LevelMap } from './map';
import { Card, Icon, Press, Rise, Row, Seg, SplitBar, Txt } from './ui';

const ORDER = [4, 3, 2, 1, 0];
const LEG = ['Mastered', 'Proficient', 'Developing', 'Emerging', 'Not enough answers'];

// Everything the screens show, read from the engine state `s` of course `id`.
export function collection(id, s) {
  const { ix, plan } = bank(id), cur = current(id), due = E.rechecksDue(ix, s);
  const taught = plan.filter(p => p.day < cur.day), v = [0, 0, 0, 0, 0];
  taught.forEach(p => { v[ORDER.indexOf(levelOf(s, p.topic))]++; });
  const stars = ix.topics.map(t => ({ n: t.n, day: E.topicState(s, t.n).mastered })).filter(x => x.day != null).sort((a, b) => a.day - b.day);
  const right = s.answers.filter(a => a.ok).length;
  return { ix, plan, cur, due, taught, v, stars, total: ix.topics.length, mastered: stars.length, done: Math.min(taught.length, plan.filter(p => s.sessions[p.n]?.done).length), answers: s.answers.length, right };
}

export const Honey = ({ size = 18, outline }) => { const c = useTheme(); return <Icon name={outline ? 'star-outline' : 'star'} size={size} color={c.honey} />; };
const Big = ({ children, small }) => <Row gap={4} style={{ alignItems: 'baseline', marginTop: 4 }}><Txt w="s" size={32} style={{ letterSpacing: -1, lineHeight: 38 }}>{children}</Txt>{small ? <Txt size={12} dim>{small}</Txt> : null}</Row>;

// S-OVERVIEW: ONE stat row (Topics taught · Mastered · Attendance); the hairline list under it lives in course.js.
export function StatGrid({ id, s, att, onMastered }) {
  const k = collection(id, s), cell = (label, v, onPress, star) => <Press onPress={onPress} disabled={!onPress} style={{ flex: 1, gap: 2 }}>
    <Txt size={12} dim>{label}</Txt><Row gap={4}>{star ? <Honey size={20} /> : null}<Txt w="s" size={24} style={{ letterSpacing: -0.5 }}>{v}</Txt></Row></Press>;
  return <Card style={{ flexDirection: 'row', gap: 12 }}>{cell('Topics taught', `${k.done} of ${k.taught.length}`)}{cell('Mastered', k.mastered, onMastered, true)}{cell('Attendance', `${att}%`)}</Card>;
}

export const open = (id, p, today) => { HP.select(); router.push({ pathname: '/topic', params: { c: id, n: p.topic, date: today ? 'today' : dayLabel(p.day), pos: p.n } }); };

function Hero({ k }) {
  const c = useTheme(), rest = k.total - k.taught.length;
  return (
    <Card style={{ gap: 8 }}>
      <Row gap={6} style={{ alignItems: 'baseline' }}><Txt w="s" size={44} style={{ letterSpacing: -1.5, lineHeight: 50 }}>{k.mastered}</Txt><Txt w="m" size={15} dim>of {k.total} topics mastered</Txt></Row>
      <Row gap={2}>
        <View style={{ flex: k.taught.length }}><SplitBar v={k.v} h={10} /></View>
        {rest ? <View style={{ flex: rest, height: 10, borderRadius: 10, borderWidth: 1, borderColor: c.strong }} /> : null}
      </Row>
      <Txt size={12} dim>{k.v.map((n, i) => `${LEG[i]} ${n}`).join(' · ')}{rest ? ` · Not taught yet ${rest}` : ''}</Txt>
    </Card>
  );
}

function Shelf({ id, k }) {
  const c = useTheme(), wash = c.dark ? '#3a2f18' : '#fdf5dd', ink = c.dark ? c.honey : c.onHoney;
  if (!k.stars.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <Row style={{ justifyContent: 'space-between' }}><Txt w="s" size={17}>Your stars · {k.stars.length}</Txt><Txt w="m" size={14} color={c.greenText} onPress={() => { HP.select(); router.push({ pathname: '/stars', params: { c: id } }); }}>See all</Txt></Row>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }} style={{ marginHorizontal: -16 }}>
        {k.stars.map((x, i) => { const p = k.plan.find(q => q.topic === x.n), due = k.due.includes(x.n);
          return <Rise key={x.n} delay={i * 50} dy={8}><Pressable onPress={() => open(id, p, p.topic === k.cur.topic)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingLeft: 10, paddingRight: 14, borderRadius: 12, backgroundColor: wash, maxWidth: 260 }}>
            <Honey size={22} outline={due} />
            <View style={{ flexShrink: 1 }}><Txt w="m" size={13} color={ink} numberOfLines={1}>{topicName(id, x.n)}</Txt><Txt size={12} color={ink} style={{ opacity: 0.75 }}>{due ? 'Refresh due' : dayLabel(x.day)}</Txt></View>
          </Pressable></Rise>; })}
      </ScrollView>
    </View>
  );
}

function Glint({ w, delay }) {
  const x = useSharedValue(-60);
  useEffect(() => { x.value = withDelay(delay, withTiming(w + 20, { duration: 900, easing: Easing.inOut(Easing.quad) })); }, []);
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { skewX: '-20deg' }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, width: 44, backgroundColor: 'rgba(255,255,255,0.35)' }, a]} />;
}
function DueDot() {
  const c = useTheme(), v = useSharedValue(0);
  useEffect(() => { v.value = withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0, { duration: 900 })), -1); }, []);
  const halo = useAnimatedStyle(() => ({ opacity: 0.55 - v.value * 0.4, transform: [{ scale: 1 + v.value * 0.9 }] }));
  return <View style={{ position: 'absolute', top: 12, right: 12, width: 8, height: 8 }}>
    <Animated.View style={[{ position: 'absolute', left: -3, top: -3, width: 14, height: 14, borderRadius: 7, backgroundColor: c.honey }, halo]} />
    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.honey }} /></View>;
}

function Tile({ id, p, k, s, w, i }) {
  const c = useTheme(), taught = p.day < k.cur.day, today = p.topic === k.cur.topic, lvl = taught ? levelOf(s, p.topic) : 0;
  const fill = !taught ? c.surface : lvl >= 4 ? c.deep : lvl ? c.l[lvl] : c.sunken, fg = !taught ? c.ink2 : lvl >= 4 ? c.onGreen : lvl ? c.onL[lvl] : c.ink; // Mastered = the path's deep disc in both themes, so it never blends into Developing
  return (
    <Rise delay={Math.min(i, 8) * 40} dy={10}>
      <Pressable onPress={() => (taught || today ? open(id, p, today) : HP.locked())} style={{ width: w, height: 118, borderRadius: 16, padding: 14, paddingBottom: 12, justifyContent: 'space-between', overflow: 'hidden', backgroundColor: fill, borderWidth: taught ? 0 : 1.5, borderColor: c.hair }}>
        <View style={{ gap: 2 }}>
          <Txt w="m" size={11} color={fg} style={{ opacity: 0.7, lineHeight: 14 }}>Topic {p.n} · {dayLabel(p.day)}</Txt>
          <Txt w="m" size={14} color={fg} numberOfLines={3} style={{ lineHeight: 19 }}>{topicName(id, p.topic)}</Txt>
        </View>
        {taught ? <Row gap={6}>{lvl >= 4 ? <Icon name="star" size={15} color={c.honey} /> : null}<Txt w="s" size={12} color={fg} style={{ lineHeight: 16 }}>{LEVEL_NAMES[lvl]}</Txt></Row> : null}
        {taught && lvl >= 4 ? <Glint w={w} delay={400 + i * 80} /> : null}
        {k.due.includes(p.topic) ? <DueDot /> : null}
      </Pressable>
    </Rise>
  );
}

function Tiles({ id, k, s }) {
  const [w, setW] = useState(0), tw = (w - 10) / 2;
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ gap: 18 }}>
      {w ? k.ix.units.map(u => <View key={u.n} style={{ gap: 10 }}>
        <Txt w="s" size={15}>Unit {u.n} · {u.name}</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{k.plan.filter(p => p.unit === u.n).map(p => <Tile key={p.n} id={id} p={p} k={k} s={s} w={tw} i={p.n} />)}</View>
      </View>) : null}
    </View>
  );
}

// S-MAP: hero, star shelf, then Path (the zigzag) or Tiles.
export function StudentTopics({ st, id }) {
  const [mode, setMode] = useState('Path'), s = st.courses[id].s, k = collection(id, s);
  return (
    <View style={{ gap: 14 }}>
      <Rise><Hero k={k} /></Rise>
      <Shelf id={id} k={k} />
      <Seg tabs={['Path', 'Tiles']} value={mode} onChange={setMode} />
      {mode === 'Path' ? <LevelMap st={st} id={id} /> : <Tiles id={id} k={k} s={s} />}
    </View>
  );
}
