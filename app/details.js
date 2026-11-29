import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { bank, COURSES, useStore } from '../src/store';
import { useTheme, F } from '../src/theme';
import { Btn, Card, H, Nav, Pill, Row, Rise, Screen, Txt } from '../src/ui';

// Record class stub: the editable study summary (only study points, never what was said).
const summary = (id, n) => `Covered ${bank(id).ix.topic[n].name}: ` + bank(id).ix.topic[n].kcs.map(k => bank(id).ix.kcs[k].name.toLowerCase()).join('; ') + '.';

export default function Details() {
  const { st } = useStore(), c = useTheme(), fac = st.role === 'faculty', { c: id = 'mec' } = useLocalSearchParams(), cfg = COURSES[id];
  const [sum, setSum] = useState(() => summary(id, cfg.session.topic));
  const marked = !fac && ['marked', 'quiz', 'done'].includes(st.courses[id].stu.phase);
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={cfg.code} title="Session details" />
      <Screen>
        <Rise><Card style={{ backgroundColor: c.greenZone, borderColor: 'transparent' }}>
          <Txt size={12} color={c.greenText}>Attendance</Txt>
          {fac ? <><Txt w="s" size={26}>57 of 60 present</Txt><Txt size={13} dim>3 absent · Arjun, Dev, Tejas</Txt></>
            : <><Txt w="s" size={22}>{marked ? 'Marked 9:57 am' : 'Not marked yet'}</Txt><Txt size={13} dim>{cfg.name} 92% · overall 84%</Txt></>}
        </Card></Rise>
        <Rise delay={50}><Card><Txt w="m">{cfg.session.label}</Txt><Txt size={13} dim>{cfg.session.range} · {cfg.session.kind} · {cfg.session.room}</Txt></Card></Rise>
        <H>Topics</H>
        <Card pad={0} style={{ gap: 0 }}>{cfg.planned.map(p => [p.name, 'Covered']).map(([t, s], i) => <Row key={t} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair, justifyContent: 'space-between' }}><Txt size={14} style={{ flex: 1 }}>{t}</Txt><Pill text={s} tone={s === 'Covered' ? 'green' : 'plain'} /></Row>)}</Card>
        <H>Course outcomes</H>
        <Card>
          {[bank(id).ix.topic[cfg.session.topic].co].flat().map(co => <Txt key={co} size={14}><Txt w="m">{co}</Txt> {bank(id).ix.course.cos.find(x => x.id === co)?.text}</Txt>)}
        </Card>
        {fac ? <>
          <H>From students</H>
          <Card>
            <Txt w="m">80% clear · 20% not clear</Txt><Txt size={13} dim>41 of 57 voted · most unclear: Radius of gyration</Txt>
            <Txt size={14}>"Does J = Ix + Iy work for a cylinder?" <Txt size={12} dim>· 3 asked</Txt></Txt>
            <Txt size={14}>"Is k the same about every axis?" <Txt size={12} dim>· 2 asked</Txt></Txt>
          </Card>
          <H>Class summary</H>
          <Card>
            <TextInput multiline value={sum} onChangeText={setSum} style={{ fontFamily: F.r, fontSize: 14, color: c.ink, minHeight: 100, textAlignVertical: 'top' }} />
            <Btn kind="outline" title="Regenerate" onPress={() => setSum(summary(id, cfg.session.topic))} />
            <Txt size={12} dim>Only study points are kept. Nothing said is stored.</Txt>
          </Card>
        </> : null}
      </Screen>
    </View>
  );
}
