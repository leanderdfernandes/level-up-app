// Settings (DM-F/S-SETTINGS) with the Demo section on top: role switch, class time, haptics, reset.
import React, { useState } from 'react';
import { Alert, Platform, Pressable, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { COURSES, PHASE_LABEL, setCourse, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { H as HP, setHapticsEnabled } from '../src/haptics';
import { Btn, Card, Icon, Nav, Row, Screen, Seg, Txt } from '../src/ui';

const CLOCK = ['daybefore', 'before', 'class', 'ending', 'quiz', 'done'];

function Toggle({ value, onChange }) {
  const c = useTheme();
  return <Switch value={value} onValueChange={v => { (v ? HP.toggleOn : HP.toggleOff)(); onChange(v); }} trackColor={{ true: c.green, false: c.sunken }} thumbColor="#fff" activeThumbColor="#fff" />;
}
const Group = ({ title, children }) => <View style={{ gap: 8, marginTop: 8 }}><Txt size={13} dim>{title}</Txt><Card pad={0} style={{ gap: 0 }}>{children}</Card></View>;
function Item({ title, sub, right, first, onPress }) {
  const c = useTheme();
  return <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, minHeight: 56, borderTopWidth: first ? 0 : 1, borderColor: c.hair }}>
    <View style={{ flex: 1 }}><Txt w="m">{title}</Txt>{sub ? <Txt size={12} dim>{sub}</Txt> : null}</View>{right ?? <Icon name="chevron-right" color={c.ink3} />}</Pressable>;
}

export default function Settings() {
  const { st, update, reset } = useStore(), c = useTheme(), fac = st.role === 'faculty';
  const [hap, setHap] = useState(true), [al, setAl] = useState([true, true, true]);
  const phase = st.courses.mec[fac ? 'fac' : 'stu'].phase;
  const setClock = p => { HP.select(); setCourse(update, 'mec', co => ({ ...co, fac: { ...co.fac, phase: p }, stu: { ...co.stu, phase: p === 'done' && !co.stu.quiz ? 'quiz' : p } })); };
  const doReset = () => {
    const run = () => { HP.destroy(); reset(); if (router.canDismiss()) router.dismissAll(); router.replace('/courses'); };
    if (Platform.OS === 'web') return run();
    Alert.alert('Reset the demo?', 'Both courses go back to Fri 11 Sep, before class. Levels are replayed from the start.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset', style: 'destructive', onPress: run }]);
  };
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav title="Settings" />
      <Screen>
        <Group title="Demo">
          <Item first title={fac ? 'Faculty view' : 'Switch to faculty view'} sub={fac ? "You're Prof. D'Mello · switch off for Riya" : "See the same course as Prof. D'Mello"} right={<Toggle value={fac} onChange={v => update(x => ({ ...x, role: v ? 'faculty' : 'student' }))} />} />
          <View style={{ padding: 16, gap: 10, borderTopWidth: 1, borderColor: c.hair }}>
            <Txt w="m">Class time · {COURSES.mec.name}</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {CLOCK.map(p => { const on = phase === p || (p === 'ending' && ['scanning', 'marked'].includes(phase));
                return <Pressable key={p} onPress={() => setClock(p)} style={{ paddingHorizontal: 12, height: 36, borderRadius: 999, justifyContent: 'center', backgroundColor: on ? c.ink : c.sunken }}>
                  <Txt w="m" size={13} color={on ? c.canvas : c.ink}>{PHASE_LABEL[p]}</Txt></Pressable>; })}
            </View>
          </View>
          <Item title="Haptics" sub="Taps, right and wrong answers, level ups" right={<Toggle value={hap} onChange={v => { setHap(v); setHapticsEnabled(v); }} />} />
          <View style={{ padding: 16, borderTopWidth: 1, borderColor: c.hair, gap: 8 }}>
            <Btn kind="outline" icon="restart-alt" title="Reset demo" onPress={doReset} />
            <Txt size={12} dim>Back to Fri 11 Sep before class, for both roles and both courses.</Txt>
          </View>
        </Group>
        <Group title="Appearance">
          <View style={{ padding: 16, gap: 10 }}>
            <Txt w="m">Theme</Txt>
            <Seg tabs={['System', 'Light', 'Dark']} value={{ system: 'System', light: 'Light', dark: 'Dark' }[st.appearance || 'system']} onChange={v => update(x => ({ ...x, appearance: v.toLowerCase() }))} />
            <Txt size={12} dim>System follows your phone's dark mode.</Txt>
          </View>
        </Group>
        <Group title="Account">
          <Item first title={fac ? 'Employee ID' : 'PR number'} right={<Txt dim size={13}>{fac ? 'FAC-ME-0412' : '2025MEC0123'}</Txt>} />
          <Item title="Email" right={<Row><Txt dim size={13}>{fac ? 'nolan.dmello@pcce.edu.in' : 'riya.dsouza@pcce.edu.in'}</Txt><Icon name="chevron-right" color={c.ink3} /></Row>} />
          <Item title="Change password" />
        </Group>
        <Group title="Alerts">
          {[['Attendance', fac ? 'When a class is not marked by 10 min after' : 'When a course drops near 75%'], ['Quizzes and topics', fac ? 'When a shared gap needs you' : 'New quiz, topic mastered'], ['Events', 'Reminders for events you joined']].map(([t, s], i) =>
            <Item key={t} first={!i} title={t} sub={s} right={<Toggle value={al[i]} onChange={v => setAl(a => a.map((x, j) => (j === i ? v : x)))} />} />)}
        </Group>
        <Group title="Privacy"><Item first title="What others see" /></Group>
        <Txt size={12} dim>{fac ? 'Students never see each other’s levels.' : 'Faculty and classmates see your name, photo, events and certificates. Never your attendance or topic levels.'}</Txt>
        <Group title="App"><Item first title="Help and support" /><Item title="Log out" right={<Icon name="logout" color={c.ink3} />} /></Group>
      </Screen>
    </View>
  );
}
