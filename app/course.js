import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { attendanceOf, studentState, warmupItems, bank, COURSES, dayLabel, levelOf, setPhase, topicName, useStore } from '../src/store';
import { ROLL } from '../src/ble';
import { H as HP } from '../src/haptics';
import { useTheme } from '../src/theme';
import { RevisionRow, SessionTile } from '../src/session';
import { LevelMap } from '../src/map';
import { HeroScreen } from '../src/hero';
import { Btn, Card, Cover, H, Icon, Nav, Row, Rise, Screen, SplitBar, Tabs, Txt } from '../src/ui';

export default function Course() {
  const { st, update } = useStore(), c = useTheme(), { c: id = 'mec', tab: t0 } = useLocalSearchParams();
  const cfg = COURSES[id], co = st.courses[id], fac = st.role === 'faculty', s = co.s;
  const tabs = fac ? ['Overview', 'Schedule', 'Topics', 'Students'] : ['Overview', 'Schedule', 'Topics'];
  const [tab, setTab] = useState(t0 || 'Overview');
  // Student: the quiz opens once the teacher confirms topics (simulated a few seconds after being marked).
  useEffect(() => {
    if (fac || co.stu.phase !== 'marked') return;
    const t = setTimeout(() => setPhase(update, id, 'stu', 'quiz'), 3500);
    return () => clearTimeout(t);
  }, [co.stu.phase, fac]);
  const { ix, plan } = bank(id), cur = cfg.session;
  const upcomingNote = p => { const n = warmupItems(id, s, p.topic).length; return fac ? (n ? 'builds on earlier topics · send a readiness check' : 'planned') : n ? `readiness check · ${n} question${n > 1 ? 's' : ''}` : "planned · you're ready"; };
  const needHelp = r => { const ss = studentState(id, r), low = plan.filter(p => p.day < cur.day && levelOf(ss, p.topic) > 0 && levelOf(ss, p.topic) < 3); const em = low.filter(p => levelOf(ss, p.topic) === 1).length; return `${low.length} topics below Proficient${em ? ` · ${em} Emerging` : ''} · attendance ${attendanceOf(r)}%`; };
  const openStudent = r => { HP.select(); router.push({ pathname: '/student', params: { c: id, roll: r } }); };
  const units = ix.units.map(u => { const ts = ix.topics.filter(t => t.unit === u.n); const v = [0, 0, 0, 0, 0]; ts.forEach(t => { const l = levelOf(s, t.n); v[[4, 3, 2, 1, 0][l]]++; }); return { ...u, v, ts }; });
  const isToday = cur.isToday;
  const past = plan.filter(p => p.day < cur.day).slice(-2), next = plan.filter(p => p.day > cur.day).slice(0, 3);

  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <HeroScreen id={id} glyph={cfg.glyph} small={`${cfg.code} · ${fac ? `${cfg.students} students` : cfg.room}`} title={cfg.name} sticky={<Tabs tabs={tabs} value={tab} onChange={setTab} />}>
      <View key={tab} style={{ padding: 16, gap: 12 }}>
        {tab === 'Overview' && <>
          <Txt w="m" size={13} color={c.greenText}>{isToday ? 'Today' : 'Latest class'} · {cfg.session.label}</Txt>
          <Rise><SessionTile st={st} id={id} /></Rise>
          {fac ? <>
            {id === 'mec' ? <Rise delay={80}><H>Needs you</H>
              <Card onPress={() => router.push({ pathname: '/session', params: { c: id } })} haptic="select" style={{ marginTop: 8 }}>
                <Txt w="m">Second moment of area</Txt><Txt size={13} color={c.caution}>30 of 60 not ready · today builds on it</Txt>
              </Card></Rise> : null}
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
            <Rise delay={80}><Card style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}><Txt w="m">Your attendance</Txt><Txt size={13} dim>{id === 'mec' ? '34 of 37 classes' : '21 of 24 classes'} · 75% needed</Txt></View>
              <Txt w="s" size={24}>{id === 'mec' ? '92%' : '88%'}</Txt>
            </Card></Rise>
            <Rise delay={120}><RevisionRow st={st} /></Rise>
            <Rise delay={160}><H right={<Txt w="m" size={13} color={c.greenText} onPress={() => setTab('Topics')}>Topics</Txt>}>Your levels</H>
              <Card style={{ marginTop: 8 }}>
                {units.map((u, i) => {
                  const m = u.v[0], p = u.v[1];
                  return <View key={u.n} style={{ gap: 6, marginTop: i ? 10 : 0 }}><Txt w="m" size={14}>Unit {u.n} · {u.name}</Txt><SplitBar v={u.v} />
                    <Txt size={12} dim>{m || p ? [m && `${m} Mastered ★`, p && `${p} Proficient`].filter(Boolean).join(' · ') : (u.n > cur.unit ? 'Not started yet' : 'Levels show after 3 answers')}</Txt></View>;
                })}
              </Card></Rise>
          </>}
        </>}
        {tab === 'Schedule' && <>
          {past.map((p, i) => { const q = s.sessions[p.n]; return <Rise key={p.n} delay={i * 50} style={{ gap: 8 }}>
            <Txt w="m" size={13} dim>{dayLabel(p.day)}</Txt>
            <Card pad={14} onPress={() => router.push({ pathname: '/topic', params: { c: id, n: p.topic, date: dayLabel(p.day), pos: p.n } })} style={{ backgroundColor: c.sunken, borderColor: 'transparent' }}><Row gap={14}><Txt w="s" size={17} style={{ width: 52 }}>{cfg.time}</Txt><View style={{ flex: 1 }}><Txt w="m" numberOfLines={2}>{topicName(id, p.topic)}</Txt><Txt size={12} dim>Session {p.n} · covered</Txt></View>
              <View style={{ alignItems: 'flex-end' }}><Txt w="s" size={14}>{fac ? `${cfg.students - 2} / ${cfg.students}` : q ? `${q.score} of ${q.total}` : 'Missed'}</Txt><Txt size={12} dim>{fac ? 'quiz closed' : 'quiz'}</Txt></View></Row></Card>
          </Rise>; })}
          <Txt w="m" size={13} color={c.greenText}>{isToday ? 'Today' : 'Latest'} · {cur.label}</Txt>
          <SessionTile st={st} id={id} />
          {next.map((p, i) => <Rise key={p.n} delay={100 + i * 50} style={{ gap: 8 }}>
            <Txt w="m" size={13} dim>{dayLabel(p.day)}</Txt>
            <Card pad={14} onPress={() => router.push({ pathname: '/upcoming', params: { c: id, n: p.n } })} haptic="select"><Row gap={14}><Txt w="s" size={17} style={{ width: 52 }}>{cfg.time}</Txt><View style={{ flex: 1 }}><Txt w="m" numberOfLines={2}>{topicName(id, p.topic)}</Txt><Txt size={12} dim>Session {p.n} · {upcomingNote(p)}</Txt></View><Icon name="chevron-right" color={c.ink3} /></Row></Card>
          </Rise>)}
          <Txt size={12} dim style={{ textAlign: 'center' }}>{plan.length} sessions this term · one topic and one quiz each</Txt>
        </>}
        {tab === 'Topics' && <LevelMap st={st} id={id} />}
        {tab === 'Students' && <>
          <H>Need help on 2+ topics · 6</H>
          {[38, 11, 19, 22].map(r => [r, needHelp(r)]).map(([r, b], i) => <Rise key={r} delay={i * 50}>
            <Card onPress={() => openStudent(r)} style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ flex: 1 }}><Txt w="m">{String(r).padStart(2, '0')} · {ROLL[r - 1]}</Txt><Txt size={13} color={c.caution}>{b}</Txt></View><Icon name="chevron-right" color={c.ink3} /></Card></Rise>)}
          <Row gap={6}><Icon name="auto-awesome" size={16} color={c.greenText} /><Txt size={13} dim style={{ flex: 1 }}>Extra practice is going to all 6. Their mentor hears if it goes on.</Txt></Row>
          <H>Everyone · {cfg.students}</H>
          <Card pad={0} style={{ gap: 0 }}>{ROLL.slice(0, cfg.students).map((n, i) => <Pressable key={i} onPress={() => openStudent(i + 1)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair, backgroundColor: pressed ? c.sunken : 'transparent' })}>
            <Txt size={14} style={{ flex: 1 }}>{String(i + 1).padStart(2, '0')} · {n}</Txt><Txt size={12} dim>{attendanceOf(i + 1)}%</Txt><Icon name="chevron-right" size={20} color={c.ink3} /></Pressable>)}</Card>
        </>}
      </View>
      </HeroScreen>
    </View>
  );
}
