// One student across the course (F-STUDENT): attendance, levels by topic (filterable), recent quizzes.
// Riya is the live phone state; everyone else is their own engine replay of the term (model.studentState).
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Engine } from '../src/fac';
import { attendanceOf, bank, COURSES, current, dayLabel, E, levelOf, studentState, topicName, useStore } from '../src/store';
import { ROLL } from '../src/ble';
import { useTheme, LEVEL_NAMES } from '../src/theme';
import { H as HP } from '../src/haptics';
import { Card, H, LevelChip, Nav, Row, Rise, Screen, Txt } from '../src/ui';

const FILTERS = ['All', 'Emerging', 'Developing', 'Proficient', 'Mastered'];

export default function Student() {
  const { st } = useStore(), c = useTheme(), { c: id = 'mec', roll = '23' } = useLocalSearchParams();
  const r = +roll, cfg = COURSES[id], { ix, plan } = bank(id), cur = current(id);
  const s = useMemo(() => (r === 23 ? st.courses[id].s : studentState(id, r)), [r, st.courses[id].s]);
  const [f, setF] = useState('All'), [told, setTold] = useState(false);
  const taught = plan.filter(p => p.day <= cur.day);
  const rows = taught.map(p => ({ ...p, lvl: levelOf(s, p.topic), x: E.topicState(s, p.topic) })).reverse();
  const shown = f === 'All' ? rows : rows.filter(x => LEVEL_NAMES[x.lvl] === f);
  const mastered = rows.filter(x => x.lvl >= 4).length, att = attendanceOf(r);
  const quizzes = plan.filter(p => s.sessions[p.n]?.done).slice(-4).reverse();
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={cfg.name} title="Student" right={<Txt w="m" color={c.greenText} style={{ paddingHorizontal: 12 }}>Message</Txt>} />
      <Screen>
        <Rise><Engine>LevelUp is giving {ROLL[r - 1].split(' ')[0]} practice on 3 topics before Mon 14 Sep.</Engine>
          <Txt w="s" size={26} style={{ lineHeight: 32, marginTop: 8 }}>{ROLL[r - 1]}</Txt>
          <Txt size={13} dim>Roll {String(r).padStart(2, '0')} · {mastered} of {ix.topics.length} topics mastered</Txt>
          <Txt w="m" size={13} color={told ? c.ink2 : c.greenText} style={{ marginTop: 6, alignSelf: 'flex-start' }} onPress={() => { if (!told) { HP.win(); setTold(true); } }}>{told ? 'Mentor notified' : 'Let the mentor know'}</Txt></Rise>
        <Rise delay={50}><Card>
          <Txt size={13} dim>Attendance</Txt>
          <Row gap={6} style={{ alignItems: 'flex-end' }}><Txt w="s" size={26}>{att}%</Txt><Txt size={13} dim style={{ marginBottom: 4 }}>this term</Txt></Row>
          {att < 75 ? <Row gap={6}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.caution }} /><Txt w="m" size={13} color={c.caution}>Below 75%</Txt></Row> : <Txt size={13} dim>Above the 75% line</Txt>}
        </Card></Rise>
        <H>Levels by topic</H>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {FILTERS.map(x => { const on = f === x; return <Pressable key={x} onPress={() => { if (!on) { HP.select(); setF(x); } }} style={{ height: 36, paddingHorizontal: 12, borderRadius: 999, justifyContent: 'center', backgroundColor: on ? c.greenZone : c.surface, borderWidth: on ? 0 : 1, borderColor: c.hair }}>
            <Txt w="m" size={13} color={on ? c.greenText : c.ink}>{x}</Txt></Pressable>; })}
        </View>
        <Card pad={0} style={{ gap: 0 }}>
          {shown.length ? shown.map((x, i) => <Row key={x.n} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}>
            <View style={{ flex: 1 }}><Txt w="m" size={15}>{topicName(id, x.topic)}</Txt>
              <Txt size={12} dim>{x.lvl >= 4 ? `Right again with new questions · ${dayLabel(x.x.mastered)}` : x.day === cur.day && cur.isToday ? 'Taught today' : `Taught ${dayLabel(x.day)}`}</Txt></View>
            <LevelChip level={x.lvl} /></Row>) : <Txt dim style={{ padding: 14 }}>No topics at this level.</Txt>}
        </Card>
        <H>Recent quizzes</H>
        <Card pad={0} style={{ gap: 0 }}>{quizzes.map((p, i) => <Row key={p.n} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}>
          <View style={{ flex: 1 }}><Txt w="m" size={15}>Session {p.n} quiz</Txt><Txt size={12} dim>{topicName(id, p.topic)} · {dayLabel(p.day)}</Txt></View>
          <Txt w="s">{s.sessions[p.n].score} of {s.sessions[p.n].total}</Txt></Row>)}</Card>
      </Screen>
    </View>
  );
}
