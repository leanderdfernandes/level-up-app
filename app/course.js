import React, { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { attendanceOf, studentState, warmupItems, bank, COURSES, dayLabel, levelOf, setPhase, topicName, useStore } from '../src/store';
import { ROLL } from '../src/ble';
import { H as HP } from '../src/haptics';
import { F, useTheme } from '../src/theme';
import { RevisionRow, SessionTile } from '../src/session';
import { LevelMap } from '../src/map';
import { Engine } from '../src/fac';
import { StatGrid, StudentTopics } from '../src/tiles';
import { HeroScreen } from '../src/hero';
import { Btn, Card, Cover, H, Icon, Nav, Row, Rise, Screen, SplitBar, Tabs, Txt } from '../src/ui';

export default function Course() {
  const { st, update } = useStore(), c = useTheme(), { c: id = 'mec', tab: t0 } = useLocalSearchParams();
  const cfg = COURSES[id], co = st.courses[id], fac = st.role === 'faculty', s = co.s;
  const tabs = fac ? ['Overview', 'Schedule', 'Topics', 'Students'] : ['Overview', 'Schedule', 'Topics'];
  const [tab, setTab] = useState(t0 || 'Overview'), [q, setQ] = useState('');
  useEffect(() => { if (t0) setTab(t0); }, [t0]); // dismissTo(..., { tab }) lands on an already-mounted course; tab taps keep the param in step
  // Student: the quiz opens once the teacher confirms topics (simulated a few seconds after being marked).
  useEffect(() => {
    if (fac || co.stu.phase !== 'marked') return;
    const t = setTimeout(() => setPhase(update, id, 'stu', 'quiz'), 3500);
    return () => clearTimeout(t);
  }, [co.stu.phase, fac]);
  const { ix, plan } = bank(id), cur = cfg.session;
  const upcomingNote = p => { const n = warmupItems(id, s, p.topic).length; return fac ? (n ? 'builds on earlier topics · send a readiness check' : 'planned') : n ? `readiness check · ${n} question${n > 1 ? 's' : ''}` : "planned · you're ready"; };
  const mastered = r => { const ss = studentState(id, r); return plan.filter(p => p.day < cur.day && levelOf(ss, p.topic) >= 4).length; };
  const openStudent = r => { HP.select(); router.push({ pathname: '/student', params: { c: id, roll: r } }); };
  const units = ix.units.map(u => { const ts = ix.topics.filter(t => t.unit === u.n); const v = [0, 0, 0, 0, 0]; ts.forEach(t => { const l = levelOf(s, t.n); v[[4, 3, 2, 1, 0][l]]++; }); return { ...u, v, ts }; });
  const isToday = cur.isToday;
  const past = plan.filter(p => p.day < cur.day).slice(-2), next = plan.filter(p => p.day > cur.day).slice(0, 3);

  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <HeroScreen id={id} glyph={cfg.glyph} small={`${cfg.code} · ${fac ? `${cfg.students} students` : cfg.room}`} title={cfg.name} sticky={<Tabs tabs={tabs} value={tab} onChange={v => { setTab(v); router.setParams({ tab: v }); }} />}>
      <View key={tab} style={{ padding: 16, gap: 12 }}>
        {tab === 'Overview' && <>
          <Txt w="m" size={13} color={c.greenText}>{isToday ? 'Today' : 'Latest class'} · {cfg.session.label}</Txt>
          <Rise><SessionTile st={st} id={id} /></Rise>
          {fac ? <>
            {id === 'mec' ? <Rise delay={80}><H>Needs you</H>
              <Card onPress={() => router.push({ pathname: '/session', params: { c: id } })} haptic="select" style={{ marginTop: 8 }}>
                <Txt w="m">Second moment of area</Txt><Txt size={13} color={c.caution}>30 of 60 not ready · today builds on it</Txt>
              </Card>
              <H>Check in with · 3</H>
              <Card pad={0} style={{ gap: 0, marginTop: 8 }}>{[[38, '68% present · 5 topics still Emerging'], [11, '74% present · 3 topics still Emerging'], [19, '71% present · 4 topics still Emerging']].map(([r, m], i) =>
                <Pressable key={r} onPress={() => openStudent(r)} style={{ flexDirection: 'row', alignItems: 'center', padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}><View style={{ flex: 1 }}><Txt w="m" size={15}>{ROLL[r - 1]}</Txt><Txt size={12} dim>{m}</Txt></View><Icon name="chevron-right" color={c.ink3} /></Pressable>)}</Card>
              <View style={{ marginTop: 8 }}><Engine>Attendance and understanding are both low. LevelUp is already giving them extra practice; a word from you helps.</Engine></View></Rise> : null}
            <Rise delay={140}><H right={<Txt w="m" size={13} color={c.greenText} onPress={() => setTab('Topics')}>Topics</Txt>}>Class understanding</H>
              <Card style={{ marginTop: 8 }}>
                {units.map((u, i) => <View key={u.n} style={{ gap: 6, marginTop: i ? 8 : 0 }}><Txt w="m" size={14}>Unit {u.n} · {u.name}</Txt>{u.n < cur.unit ? <SplitBar v={[4, 22, 20, 9, 5]} /> : u.n === cur.unit ? <SplitBar v={[2, 13, 24, 12, 9]} /> : <Txt size={12} dim>Not taught yet</Txt>}</View>)}
                <Txt size={12} dim>Mastered · Proficient · Developing · Emerging · Not enough answers</Txt>
              </Card></Rise>
            <Rise delay={200}><Card>
              <Row style={{ justifyContent: 'space-between' }}><Txt w="m">Daily attendance</Txt><Txt w="s" size={22}>91%</Txt></Row>
              <Txt size={13} dim>This term · last 6 sessions held · 75% line</Txt>
              <View style={{ height: 70, justifyContent: 'flex-end' }}>
                <View style={{ position: 'absolute', left: 0, right: 0, bottom: 70 * 0.375, height: 1, borderStyle: 'dashed', borderWidth: 0.5, borderColor: c.ink3 }} />
                <Row gap={8} style={{ alignItems: 'flex-end' }}>{[92, 88, 95, 85, 90, 95].map((v, i) => <View key={i} style={{ flex: 1, height: (v - 60) * 1.75, borderRadius: 6, backgroundColor: i === 5 ? c.green : c.greenTint }} />)}</Row>
              </View>
              <Row>{['Mon 31', 'Wed 2', 'Fri 4', 'Mon 7', 'Wed 9', 'Fri 11'].map(d => <Txt key={d} size={10} dim style={{ flex: 1, textAlign: 'center' }}>{d}</Txt>)}</Row>
            </Card></Rise>
          </> : <>
            <Rise delay={80}><StatGrid id={id} s={s} att={id === 'mec' ? 92 : 88} onMastered={() => setTab('Topics')} /></Rise>
            <Rise delay={140}><H right={<Txt w="m" size={13} color={c.greenText} onPress={() => setTab('Topics')}>Topics</Txt>}>Your understanding</H>
              <Card pad={0} style={{ gap: 0, marginTop: 8 }}>
                <RevisionRow st={st} bare />
                {units.map(u => {
                  const m = u.v[0], p = u.v[1];
                  return <View key={u.n} style={{ gap: 6, padding: 14, borderTopWidth: 1, borderColor: c.hair }}><Txt w="m" size={14}>Unit {u.n} · {u.name}</Txt><SplitBar v={u.v} />
                    <Txt size={12} dim>{m || p ? [m && `${m} Mastered ★`, p && `${p} Proficient`].filter(Boolean).join(' · ') : (u.n > cur.unit ? 'Not started yet' : 'Levels show after 3 answers')}</Txt></View>;
                })}
              </Card></Rise>
          </>}
        </>}
        {tab === 'Schedule' && <>
          {past.map((p, i) => { const q = s.sessions[p.n]; return <Rise key={p.n} delay={i * 50} style={{ gap: 8 }}>
            <Txt w="m" size={13} dim>{dayLabel(p.day)}</Txt>
            <Card pad={14} onPress={() => router.push({ pathname: '/topic', params: { c: id, n: p.topic, date: dayLabel(p.day), pos: p.n } })} style={{ backgroundColor: c.sunken, borderColor: 'transparent' }}><Row gap={14}><Txt w="s" size={17} style={{ width: 52 }}>{cfg.time}</Txt><View style={{ flex: 1 }}><Txt w="m" numberOfLines={2}>{topicName(id, p.topic)}</Txt><Txt size={12} dim>Session {p.n} · covered</Txt></View>
              <View style={{ alignItems: 'flex-end' }}><Txt w="s" size={14}>{fac ? `${cfg.students - 2} of ${cfg.students}` : q ? `${q.score} of ${q.total}` : 'Missed'}</Txt><Txt size={12} dim>{fac ? 'quiz closed' : 'quiz'}</Txt></View><Icon name="chevron-right" color={c.ink3} /></Row></Card>
          </Rise>; })}
          <Txt w="m" size={13} color={c.greenText}>{isToday ? 'Today' : 'Latest'} · {cur.label}</Txt>
          <SessionTile st={st} id={id} />
          {next.map((p, i) => <Rise key={p.n} delay={100 + i * 50} style={{ gap: 8 }}>
            <Txt w="m" size={13} dim>{dayLabel(p.day)}</Txt>
            <Card pad={14} onPress={() => router.push({ pathname: '/upcoming', params: { c: id, n: p.n } })} haptic="select"><Row gap={14}><Txt w="s" size={17} style={{ width: 52 }}>{cfg.time}</Txt><View style={{ flex: 1 }}><Txt w="m" numberOfLines={2}>{topicName(id, p.topic)}</Txt><Txt size={12} dim>Session {p.n} · {upcomingNote(p)}</Txt></View><Icon name="chevron-right" color={c.ink3} /></Row></Card>
          </Rise>)}
          <Txt size={12} dim style={{ textAlign: 'center' }}>{plan.length} sessions this term · one topic and one quiz each</Txt>
        </>}
        {tab === 'Topics' && (fac ? <LevelMap st={st} id={id} /> : <StudentTopics st={st} id={id} />)}
        {tab === 'Students' && <>
          <Row gap={8} style={{ height: 44, paddingHorizontal: 14, borderRadius: 12, backgroundColor: c.sunken }}><Icon name="search" size={20} color={c.ink2} /><TextInput value={q} onChangeText={setQ} placeholder="Search by name or roll number" placeholderTextColor={c.ink2} style={{ flex: 1, fontSize: 15, color: c.ink, fontFamily: F.r, outlineStyle: 'none' }} /></Row>
          <Engine>LevelUp gives each student practice on their own gaps. Tap anyone to see their topics.</Engine>
          <H>{q ? 'Matches' : `Everyone · ${cfg.students}`}</H>
          <Card pad={0} style={{ gap: 0 }}>{ROLL.slice(0, cfg.students).map((n, i) => [n, i]).filter(([n, i], _, __, t = q.trim().toLowerCase()) => !t || n.toLowerCase().includes(t) || String(i + 1) === t || String(i + 1).padStart(2, '0') === t).map(([n, i], k) => <Pressable key={i} onPress={() => openStudent(i + 1)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 14, borderTopWidth: k ? 1 : 0, borderColor: c.hair, backgroundColor: pressed ? c.sunken : 'transparent' })}>
            <View style={{ flex: 1, paddingVertical: 8 }}><Txt size={14}>{String(i + 1).padStart(2, '0')} · {n}</Txt><Txt size={12} dim>{mastered(i + 1) ? `${mastered(i + 1)} topic${mastered(i + 1) > 1 ? 's' : ''} mastered ★ · ` : ''}{attendanceOf(i + 1)}% present</Txt></View><Icon name="chevron-right" size={20} color={c.ink3} /></Pressable>)}</Card>
        </>}
      </View>
      </HeroScreen>
    </View>
  );
}
