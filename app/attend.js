// Attendance at the END of class. Faculty: scan → confirm → marked (bee + ring). Student: listening → heard (waves) → marked.
// Transport is FAKE (src/ble.js); the screens only use scanRoll()/listen().
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COURSES, setPhase, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { haptic, H } from '../src/haptics';
import { listen, ROLL, scanRoll } from '../src/ble';
import { BeeFlight, Btn, Cover, EASE, Icon, Nav, Pill, Row, Rise, Screen, Seg, Txt } from '../src/ui';
import { Ring } from '../src/motion';

export default function Attend() {
  const { st } = useStore();
  return st.role === 'faculty' ? <Faculty /> : <Student />;
}

const pad2 = r => String(r).padStart(2, '0');

function Faculty() {
  const { update } = useStore(), c = useTheme(), { c: id = 'mec' } = useLocalSearchParams(), cfg = COURSES[id];
  const [present, setPresent] = useState({}), [hand, setHand] = useState({});
  const [view, setView] = useState('Grid'), [step, setStep] = useState('scan');
  useEffect(() => {
    setPhase(update, id, 'fac', 'scanning');
    return scanRoll(r => { setPresent(p => (p[r] === undefined ? { ...p, [r]: true } : p)); haptic('cell', { gap: 70 }); });
  }, []);
  const n = Object.values(present).filter(Boolean).length;
  const flip = r => { H.select(); setPresent(p => ({ ...p, [r]: !p[r] })); setHand(h => ({ ...h, [r]: true })); };
  const absent = ROLL.map((_, i) => i + 1).filter(r => !present[r]);

  if (step === 'marked') return (
    <Screen footer={<>
      <Rise delay={1300}><Btn title="Confirm topics" onPress={() => router.replace({ pathname: '/covered', params: { c: id } })} /></Rise>
      <Btn kind="quiet" title="Back to course" onPress={() => router.dismissTo({ pathname: '/course', params: { c: id } })} />
    </>}>
      <View style={{ alignItems: 'center', gap: 6, marginTop: 24 }}>
        <BeeFlight delay={1650} duration={1900} />
        <Rise delay={400}><Txt w="s" size={30} style={{ textAlign: 'center', lineHeight: 38 }}>Attendance marked</Txt></Rise>
        <Rise delay={480}><Txt dim style={{ textAlign: 'center' }}>{cfg.name} · {cfg.session.label} · 9:58 am</Txt></Rise>
        <View style={{ marginTop: 24 }}><Ring value={n / 60} count={n} sub="of 60 present" delay={200} duration={1100} onClose={() => H.win()} /></View>
        <Rise delay={1300}><Txt dim style={{ marginTop: 12 }}>{60 - n} absent</Txt></Rise>
      </View>
    </Screen>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`${cfg.code} · ${cfg.session.label}`} title="Attendance" />
      <Screen footer={step === 'confirm' ? (
        <Rise dy={30} style={{ gap: 10 }}>
          <Txt w="s" size={20}>Confirm attendance?</Txt>
          <Row gap={10}>
            <View style={{ flex: 1, backgroundColor: c.greenZone, borderRadius: 14, padding: 14 }}><Txt w="s" size={28} color={c.greenText}>{n}</Txt><Txt size={13} color={c.greenText}>present</Txt></View>
            <View style={{ flex: 1, backgroundColor: c.sunken, borderRadius: 14, padding: 14 }}><Txt w="s" size={28}>{60 - n}</Txt><Txt size={13} dim>absent</Txt></View>
          </Row>
          <Txt w="m" color={c.greenText} onPress={() => { setView('List'); setStep('scan'); }}>Review absent</Txt>
          <Btn title="Confirm attendance" onPress={() => { setPhase(update, id, 'fac', 'marked'); setStep('marked'); }} />
          <Btn kind="quiet" title="Keep scanning" onPress={() => setStep('scan')} />
        </Rise>
      ) : <Btn title="Confirm attendance" onPress={() => setStep('confirm')} />}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt w="s" size={30}>{n} <Txt dim size={18}>/ 60 present</Txt></Txt>
          <View style={{ width: 150 }}><Seg tabs={['Grid', 'List']} value={view} onChange={setView} /></View>
        </Row>
        {view === 'Grid' ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {ROLL.map((_, i) => <Cell key={i} r={i + 1} on={present[i + 1]} hand={hand[i + 1]} onPress={() => flip(i + 1)} />)}
          </View>
        ) : (
          <View style={{ backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.hair, paddingVertical: 4 }}>
            {[...absent, ...ROLL.map((_, i) => i + 1).filter(r => present[r])].map(r => (
              <Row key={r} style={{ justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 14 }}>
                <Txt size={14}>{pad2(r)} · {ROLL[r - 1]}</Txt>
                <Pill text={present[r] ? 'Present' : 'Absent'} tone={present[r] ? 'green' : 'plain'} onPress={() => flip(r)} />
              </Row>))}
          </View>
        )}
        <Row gap={14}><Pill tone="green" text="Present" /><Pill text="Absent" /><Row gap={4}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.caution }} /><Txt size={12} dim>Changed by hand</Txt></Row></Row>
      </Screen>
    </View>
  );
}

function Cell({ r, on, hand, onPress }) {
  const c = useTheme(), a = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => { Animated.timing(a, { toValue: on ? 1 : 0, duration: 260, easing: EASE, useNativeDriver: true }).start(); }, [on]);
  return (
    <Pressable onPress={onPress} style={{ width: '15.2%', aspectRatio: 1 }}>
      <View style={{ flex: 1, borderRadius: 12, borderWidth: 1, borderColor: on ? c.greenTint : c.hair, backgroundColor: c.surface, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.greenZone, opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }} />
        <Txt w="m" size={14} color={on ? c.greenText : c.ink3}>{pad2(r)}</Txt>
        {hand ? <View style={{ position: 'absolute', top: 5, right: 5, width: 6, height: 6, borderRadius: 3, backgroundColor: c.caution }} /> : null}
      </View>
    </Pressable>
  );
}

function Student() {
  const { update } = useStore(), c = useTheme(), { c: id = 'mec' } = useLocalSearchParams(), cfg = COURSES[id];
  const { width } = useWindowDimensions(), ins = useSafeAreaInsets();
  const [step, setStep] = useState('listen');
  const glow = useRef(new Animated.Value(0.25)).current, waves = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    const g = Animated.loop(Animated.sequence([Animated.timing(glow, { toValue: 0.8, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(glow, { toValue: 0.25, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true })]));
    g.start();
    const timers = [];
    const stop = listen(() => {
      g.stop(); setStep('heard');
      Animated.stagger(180, waves.map(w => Animated.timing(w, { toValue: 1, duration: 900, easing: EASE, useNativeDriver: true }))).start();
      timers.push(setTimeout(() => H.soft(), 700)); // the first wave lands on the word
      timers.push(setTimeout(() => { setPhase(update, id, 'stu', 'marked'); setStep('marked'); }, 1700));
    });
    return () => { g.stop(); stop(); timers.forEach(clearTimeout); };
  }, []);

  if (step === 'marked') return (
    <Screen footer={<Rise delay={1300}><Btn title="Back to schedule" onPress={() => router.dismissTo({ pathname: '/course', params: { c: id, tab: 'Schedule' } })} /></Rise>}>
      <View style={{ alignItems: 'center', gap: 6, marginTop: 16 }}>
        <Row gap={8} style={{ borderWidth: 1, borderColor: c.hair, backgroundColor: c.surface, borderRadius: 999, padding: 4, paddingRight: 14 }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, overflow: 'hidden' }}><Cover id={id} glyph={cfg.glyph} height={28} radius={14} /></View>
          <Txt w="m" size={13}>{cfg.name} · {cfg.session.time} · {cfg.session.room}</Txt>
        </Row>
        <BeeFlight height={96} delay={1650} duration={1900} />
        <Rise delay={400}><Txt w="s" size={32} style={{ lineHeight: 40 }}>You're marked</Txt></Rise>
        <Rise delay={480}><Txt dim>Marked at 9:57 am</Txt></Rise>
        <View style={{ marginTop: 20 }}><Ring value={0.92} count={92} suffix="%" sub={cfg.name} tick={0.75} delay={200} duration={1100} onClose={() => H.win()} /></View>
        <Rise delay={1300} style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
          <Txt dim>Overall 84% · 109 of 130</Txt>
          <Row gap={6}>{[0, 1, 2, 3].map(i => <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.honey, opacity: 0.55 + i * 0.15 }} />)}<Txt size={13} dim> 4 in a row</Txt></Row>
        </Rise>
      </View>
    </Screen>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas, paddingTop: ins.top, overflow: 'hidden' }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -width * 0.9, left: -width * 0.25, width: width * 1.5, height: width * 1.2, borderRadius: width, backgroundColor: c.greenTint, opacity: Animated.multiply(glow, 0.35) }} />
      {waves.map((w, i) => <Animated.View key={i} pointerEvents="none" style={{ position: 'absolute', top: -width * 0.6, left: width * 0.1, width: width * 0.8, height: width * 0.8, borderRadius: width, borderWidth: 3, borderColor: c.green,
        opacity: w.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.8, 0] }), transform: [{ translateY: w.interpolate({ inputRange: [0, 1], outputRange: [0, width * 0.9] }) }, { scale: w.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.4] }) }] }} />)}
      <Row gap={12} style={{ marginTop: 56, paddingHorizontal: 20 }}>
        <View style={{ width: 52, height: 40, borderRadius: 10, overflow: 'hidden' }}><Cover id={id} glyph={cfg.glyph} height={40} radius={10} /></View>
        <View><Txt w="s">{cfg.name}</Txt><Txt size={13} dim>{cfg.session.time} · {cfg.session.room}</Txt></View>
      </Row>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 32 }}>
        {step === 'heard'
          ? <Rise dy={-30}><Txt w="s" size={40} color={c.greenText} style={{ lineHeight: 48 }}>Marked</Txt></Rise>
          : <><Icon name="smartphone" size={64} color={c.ink2} />
            <Txt w="m" size={18} style={{ textAlign: 'center' }}>Hold your phone up. Your teacher's phone is calling the roll.</Txt>
            <Row gap={6}><Icon name="bluetooth" size={18} color={c.greenText} /><Txt size={13} color={c.greenText}>Bluetooth on · listening</Txt></Row></>}
      </View>
      {step === 'listen' ? <View style={{ padding: 16, paddingBottom: 16 + ins.bottom }}><Btn kind="outline" title="Stop listening" onPress={() => router.back()} /></View> : null}
    </View>
  );
}
