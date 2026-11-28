// New course flow (20-setup + r9 boards) for a default course, Mechanics of Solids. Uploads are real file picks
// shown on screen and dropped on the next step: nothing is read or kept (no AI edits in the demo).
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import Svg, { Path } from 'react-native-svg';
import { NEW_COURSE, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { H as HP } from '../src/haptics';
import { Btn, Card, EASE, Icon, Nav, Pill, POP, Row, Rise, Screen, Txt } from '../src/ui';

const STEPS = ['Syllabus', 'Read', 'Resources', 'Timetable', 'Quizzes', 'Ready'];
const pick = async () => { try { const r = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: false, multiple: false }); return r.canceled ? null : r.assets?.[0]; } catch { return null; } };
const size = b => (b ? (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`) : '');

function FileChip({ f, onRemove }) {
  const c = useTheme();
  return <Rise dy={8}><Row gap={10} style={{ backgroundColor: c.greenZone, borderRadius: 12, padding: 10 }}>
    <Icon name="description" color={c.greenText} /><View style={{ flex: 1 }}><Txt w="m" size={14} numberOfLines={1}>{f.name}</Txt><Txt size={12} dim>{size(f.size) || 'Ready'}</Txt></View>
    {onRemove ? <Pressable onPress={onRemove} hitSlop={8}><Icon name="close" size={18} color={c.ink2} /></Pressable> : null}
  </Row></Rise>;
}

export default function Setup() {
  const { update } = useStore(), c = useTheme();
  const [step, setStep] = useState(0), [file, setFile] = useState(null), [res, setRes] = useState({}), [mode, setMode] = useState('auto'), [reading, setReading] = useState(false);
  const next = () => { HP.select(); setFile(null); setRes({}); setStep(s => s + 1); }; // uploads are dropped on the next screen
  const read = () => { setReading(true); setTimeout(() => { setReading(false); next(); }, 1400); };
  const done = () => { update(x => ({ ...x, newCourse: true })); router.replace('/newcourse'); };

  const body = [
    <>
      <Txt w="s" size={26} style={{ lineHeight: 32 }}>Let's get {NEW_COURSE.code} ready</Txt>
      <Txt dim>One step. LevelUp reads the rest from your syllabus.</Txt>
      <Card onPress={async () => { const f = await pick(); if (f) { HP.snap(); setFile(f); } }} haptic="select" style={{ alignItems: 'center', paddingVertical: 28, borderStyle: 'dashed', borderColor: c.strong }}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.greenZone, alignItems: 'center', justifyContent: 'center' }}><Icon name="upload-file" size={26} color={c.greenText} /></View>
        <Txt w="m">Upload your syllabus</Txt><Txt size={13} dim>PDF or Word</Txt>
      </Card>
      {file ? <FileChip f={file} onRemove={() => setFile(null)} /> : null}
      <Txt w="s" size={16} style={{ marginTop: 8 }}>What happens next</Txt>
      {[['account-tree', 'Units, topics and course outcomes', 'Read from the syllabus'], ['event-note', 'Your lesson plan', 'Matched to your sessions']].map(([i, a, b]) => <Row key={a} gap={12}><Icon name={i} color={c.ink2} /><View><Txt w="m" size={14}>{a}</Txt><Txt size={12} dim>{b}</Txt></View></Row>)}
      {reading ? <Reading /> : null}
    </>,
    <>
      <Txt w="s" size={24}>{NEW_COURSE.units.length} units · {NEW_COURSE.units.reduce((a, u) => a + u[1], 0)} topics found</Txt>
      <Txt dim>Course outcomes are tagged for you. Tap a tag to change it.</Txt>
      <Card pad={0} style={{ gap: 0 }}>{NEW_COURSE.units.map(([u, n, co], i) => <Rise key={u} delay={i * 70}><View style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair, gap: 6 }}>
        <Txt w="m">Unit {i + 1} · {u}</Txt><Row gap={6}><Txt size={12} dim>{n} topics</Txt>{co.split(' ').map(x => <Pill key={x} text={x} />)}</Row></View></Rise>)}</Card>
      <Card><Txt w="m">Lesson plan</Txt><Txt size={13} dim>Matched to 42 sessions · Mon 14 Sep – Fri 4 Dec · 3 a week</Txt></Card>
    </>,
    <>
      <Row gap={8}><Txt w="s" size={24}>Add resources</Txt><Pill text="Optional" /></Row>
      <Txt dim>One folder per unit. Students see them in Resources, in the same order.</Txt>
      <Card pad={0} style={{ gap: 0 }}>
        {[...NEW_COURSE.units.slice(0, 4).map((u, i) => [`Unit ${i + 1}`, u[0]]), ['General', 'For the whole course'], ['Question papers', 'Quizzes match their style · only you see them']].map(([a, b], i) => (
          <View key={a} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair, gap: 8 }}>
            <Row gap={12}><Icon name="folder-open" color={c.ink2} /><View style={{ flex: 1 }}><Txt w="m">{a}</Txt><Txt size={12} dim>{res[a] ? '1 file' : b}</Txt></View>
              <Pressable onPress={async () => { const f = await pick(); if (f) { HP.snap(); setRes(r => ({ ...r, [a]: f })); } }} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.sunken, alignItems: 'center', justifyContent: 'center' }}><Icon name="add" /></Pressable></Row>
            {res[a] ? <FileChip f={res[a]} /> : null}
          </View>))}
      </Card>
    </>,
    <>
      <Txt w="s" size={24}>Your timetable</Txt>
      <Txt dim>Read from the college timetable. Tap a class to change it.</Txt>
      <Card pad={0} style={{ gap: 0 }}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => { const on = ['Mon', 'Wed', 'Fri'].includes(d);
        return <Row key={d} style={{ padding: 12, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}><Txt w="m" style={{ width: 44 }}>{d}</Txt>
          <View style={{ flex: 1 }}>{on ? <View style={{ alignSelf: 'flex-start', backgroundColor: c.greenZone, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}><Txt w="m" size={13} color={c.greenText}>11–12 · Lecture · Room 105</Txt></View> : <Txt size={13} dim>No class</Txt>}</View>
          <Icon name="add" color={c.ink3} /></Row>; })}</Card>
      <Txt size={13} dim>3 classes a week · 42 sessions</Txt>
    </>,
    <>
      <Txt w="s" size={24}>How should quizzes go out?</Txt>
      <Txt dim>A short quiz after each class. Change it any time.</Txt>
      {[['auto', 'Send automatically', 'Goes out when you confirm what you covered.', true], ['review', 'Review first', "You check it after you confirm. If you don't get to it, it goes at 6 pm."]].map(([k, a, b, rec]) => (
        <Card key={k} onPress={() => { if (mode !== k) { HP.select(); setMode(k); } }} style={[{ flexDirection: 'row', gap: 12 }, mode === k && { borderColor: c.green, backgroundColor: c.greenZone }]}>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: mode === k ? c.green : c.strong, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>{mode === k ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.green }} /> : null}</View>
          <View style={{ flex: 1, gap: 4 }}><Row gap={8}><Txt w="m">{a}</Txt>{rec ? <Pill tone="green" text="Recommended" /> : null}</Row><Txt size={13} dim>{b}</Txt></View>
        </Card>))}
    </>,
    <ReadyStep />,
  ][step];

  const cta = [
    { t: reading ? 'Reading your syllabus…' : 'See what LevelUp read', on: read, off: !file || reading },
    { t: 'Add resources', on: next }, { t: 'Set timetable', on: next, skip: true }, { t: 'Set up quizzes', on: next }, { t: 'Turn on LevelUp', on: next }, { t: 'Go to course', on: done },
  ][step];
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav icon={step ? 'arrow-back' : 'close'} small={`${NEW_COURSE.name} · ${Math.min(step + 1, 5)} of 5`} title={step === 5 ? 'All set' : 'Set up'} onBack={step && step < 5 ? () => { setFile(null); setRes({}); setStep(step - 1); } : undefined} />
      <Row gap={4} style={{ paddingHorizontal: 16, paddingBottom: 8 }}>{STEPS.slice(0, 5).map((_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? c.green : c.sunken }} />)}</Row>
      <Screen key={step} footer={<>{<Btn title={cta.t} disabled={cta.off} onPress={cta.on} />}{cta.skip ? <Btn kind="quiet" title="Skip" onPress={next} /> : null}</>}>{body}</Screen>
    </View>
  );
}

function Reading() {
  const c = useTheme(), a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 1300, easing: EASE, useNativeDriver: false }).start(); }, []);
  return <View style={{ height: 6, borderRadius: 3, backgroundColor: c.sunken, overflow: 'hidden' }}><Animated.View style={{ height: 6, backgroundColor: c.green, width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} /></View>;
}

const APath = Animated.createAnimatedComponent(Path);
function ReadyStep() {
  const c = useTheme(), d = useRef(new Animated.Value(0)).current, s = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([Animated.timing(s, { toValue: 1, duration: 500, easing: POP, useNativeDriver: false }), Animated.timing(d, { toValue: 1, duration: 420, delay: 250, easing: EASE, useNativeDriver: false })]).start();
    const t = setTimeout(() => HP.win(), 620); return () => clearTimeout(t);
  }, []);
  return <View style={{ alignItems: 'center', gap: 10, marginTop: 30 }}>
    <Animated.View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: c.green, alignItems: 'center', justifyContent: 'center', transform: [{ scale: s }] }}>
      <Svg width={44} height={44} viewBox="0 0 30 30"><APath d="M5 15 L12 23 L26 6" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="34 34" strokeDashoffset={d.interpolate({ inputRange: [0, 1], outputRange: [34, 0] })} /></Svg>
    </Animated.View>
    <Rise delay={400}><Txt w="s" size={26}>{NEW_COURSE.code} is ready</Txt></Rise>
    <Rise delay={480}><Txt dim>LevelUp is on. Nothing else to do.</Txt></Rise>
    <Rise delay={600} style={{ alignSelf: 'stretch' }}><Card pad={0} style={{ gap: 0, marginTop: 12 }}>
      {[['First class', NEW_COURSE.firstClass], ['Quizzes on', 'Sent when you confirm what you covered'], ['Students see their topics', 'From the first class']].map(([a, b], i) => <View key={a} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}><Txt w="m">{a}</Txt><Txt size={13} dim>{b}</Txt></View>)}
    </Card></Rise>
  </View>;
}
