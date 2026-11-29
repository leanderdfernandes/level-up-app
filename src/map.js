// Topics: the level map, one unit at a time (unit chips scale to any syllabus). Every topic of the course is a node,
// placed by the engine's lesson plan: held sessions show the level, today's has Start, later ones are locked with their date.
// Student = discs in their level colour, honey ring, no connecting lines. Faculty = one colour: filled taught, outlined planned.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { bank, current, dayLabel, levelOf, topicName } from './store';
import { useTheme } from './theme';
import { H as HP } from './haptics';
import { Icon, LevelChip, POP, Txt } from './ui';

const X = [0.04, 0.6, 0.14, 0.66, 0.04, 0.58]; // zigzag: disc centre as a share of the free width

function Node({ t, i, st, id, width }) {
  const c = useTheme(), fac = st.role === 'faculty', cur = current(id);
  const held = t.day < cur.day, today = t.topic === cur.topic, locked = !held && !today;
  const lvl = locked ? 0 : levelOf(st.courses[id].s, t.topic);
  const start = !fac && today && st.courses[id].stu.phase !== 'done';
  const size = start ? 84 : 66, ring = !locked && !fac;
  const pop = useRef(new Animated.Value(0)).current, bob = useRef(new Animated.Value(0)).current, shake = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(pop, { toValue: 1, duration: 520, delay: 80 + Math.min(i, 8) * 90, easing: POP, useNativeDriver: true }).start();
    if (start) Animated.loop(Animated.sequence([Animated.timing(bob, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true })])).start();
  }, []);
  const tap = () => {
    if (locked) { HP.locked(); Animated.sequence([10, -8, 6, -3, 0].map(v => Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true }))).start(); return; }
    HP.select();
    router.push({ pathname: '/topic', params: { c: id, n: t.topic, date: today ? 'today' : dayLabel(t.day), pos: i + 1 } });
  };
  const fill = fac ? (locked ? 'transparent' : c.green) : locked ? c.sunken : lvl >= 4 ? c.deep : lvl ? c.l[lvl] : c.surface;
  const fg = fac ? c.onGreen : c.onL[lvl];
  const free = Math.max(0, width - size), left = free * X[i % X.length], textLeft = left < free / 2;
  return (
    <Animated.View renderToHardwareTextureAndroid style={{ height: size + 38, marginBottom: 4, opacity: pop, transform: [{ translateX: shake }] }}>
      <Pressable onPress={tap} style={{ position: 'absolute', left, top: 22 }} hitSlop={8}>
        <Animated.View style={{ transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}>
          {ring ? <View style={{ position: 'absolute', left: -6, top: -6, width: size + 12, height: size + 12, borderRadius: (size + 12) / 2, borderWidth: 3, borderColor: lvl >= 4 ? c.honey : c.strong }} /> : null}
          <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: fill, alignItems: 'center', justifyContent: 'center', borderWidth: fac && locked ? 2 : locked ? 1 : 0, borderColor: fac ? c.green : c.hair }}>
            {locked ? <Icon name="lock-outline" color={c.ink3} /> : !fac && lvl >= 4 ? <Icon name="star" size={30} color={c.onDeep} /> : <Txt w="s" size={start ? 26 : 20} color={fg}>{i + 1}</Txt>}
          </View>
        </Animated.View>
        {start ? <Animated.View style={{ position: 'absolute', top: -34, alignSelf: 'center', alignItems: 'center', transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }}>
          <View style={{ backgroundColor: c.green, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 5 }}><Txt w="s" size={13} color={c.onGreen}>Start</Txt></View>
          <View style={{ width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 6, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: c.green }} />
        </Animated.View> : null}
      </Pressable>
      <Pressable onPress={tap} style={{ position: 'absolute', top: 22, height: size, justifyContent: 'center', gap: 2, ...(textLeft ? { left: left + size + 18, right: 0 } : { left: 0, right: width - left + 18, alignItems: 'flex-end' }) }}>
        <Txt w="m" size={15} dim={locked} numberOfLines={2} style={{ textAlign: textLeft ? 'left' : 'right' }}>{topicName(id, t.topic)}</Txt>
        <Txt size={12} dim>Topic {i + 1} · {today ? (cur.isToday ? 'today' : cur.label) : dayLabel(t.day)}</Txt>
        {!fac && !locked ? <View style={{ alignSelf: textLeft ? 'flex-start' : 'flex-end' }}><LevelChip level={lvl} /></View> : null}
      </Pressable>
    </Animated.View>
  );
}

export function LevelMap({ st, id }) {
  const c = useTheme(), { ix, plan } = bank(id), cur = current(id);
  const [unit, setUnit] = useState(cur.unit), [w, setW] = useState(0);
  const nodes = plan.filter(p => p.unit === unit), u = ix.units.find(x => x.n === unit);
  const taught = nodes.filter(p => p.day <= cur.day).length;
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
        {ix.units.map(x => { const on = x.n === unit;
          return <Pressable key={x.n} onPress={() => { if (!on) { HP.select(); setUnit(x.n); } }} style={{ height: 36, paddingHorizontal: 14, borderRadius: 999, justifyContent: 'center', backgroundColor: on ? c.surface : 'transparent', borderWidth: 1, borderColor: on ? c.strong : c.hair }}>
            <Txt w={on ? 's' : 'm'} size={13} dim={!on}>Unit {x.n}{x.n === cur.unit ? ' · now' : ''}</Txt></Pressable>; })}
      </ScrollView>
      <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.hair, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <View style={{ flex: 1 }}><Txt size={12} dim>Unit {u.n} · {u.hours} hours</Txt><Txt w="s" size={17} numberOfLines={2}>{u.name}</Txt></View>
        <View style={{ marginLeft: 12, alignItems: 'flex-end' }}><Txt w="s" size={15}>{taught} of {nodes.length}</Txt><Txt size={11} dim>taught</Txt></View>
      </View>
      {w ? nodes.map((t, i) => <Node key={`${unit}-${t.n}`} t={t} i={i} st={st} id={id} width={w} />) : null}
    </View>
  );
}
