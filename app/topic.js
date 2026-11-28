// One topic. Student: own level from the engine, what I can do (skill estimates), path to Mastered, practice.
// Faculty: the class split on this topic (story data).
import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { bank, dayLabel, E, levelOf, topicName, useStore } from '../src/store';
import { useTheme, LEVEL_NAMES } from '../src/theme';
import { Bar, Btn, Card, H, Icon, LevelChip, Nav, Row, Rise, Screen, SplitBar, Txt } from '../src/ui';

export default function Topic() {
  const { st } = useStore(), c = useTheme(), { c: id = 'mec', n, date, pos } = useLocalSearchParams();
  const tn = +n, s = st.courses[id].s, lvl = levelOf(s, tn), t = E.topicState(s, tn), { ix } = bank(id);
  const taught = date === 'today' ? 'Fri 11 Sep' : date;
  if (st.role === 'faculty') return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`Topics · Level ${pos}`} title={topicName(id, tn)} />
      <Screen>
        <Txt size={13} dim>Taught {taught} · 41 answered</Txt>
        <Rise><Card><SplitBar v={[2, 13, 18, 8, 0]} h={10} /><Txt size={13}>2 Mastered ★ · 13 Proficient · 18 Developing · 8 Emerging</Txt><Txt size={13} dim>26 of 41 not yet Proficient</Txt></Card></Rise>
        <Rise delay={60}><H>What the class can do</H></Rise>
        {ix.topic[tn].kcs.slice(0, 3).map((k, i) => <Rise key={k} delay={100 + i * 60}><Card><Row style={{ justifyContent: 'space-between' }}><Txt size={14} style={{ flex: 1 }}>{bank(id).ix.kcs[k].name}</Txt><Txt w="s">{[78, 66, 39][i]}%</Txt></Row><Bar value={[0.78, 0.66, 0.39][i]} h={6} delay={200 + i * 80} /></Card></Rise>)}
        <H>Revision</H>
        <Card><Txt w="m">Revision starts a week after Proficient</Txt><Txt size={13} dim>Right again, and a student has it Mastered</Txt></Card>
        <Row gap={6}><Icon name="auto-awesome" size={16} color={c.greenText} /><Txt size={13} dim style={{ flex: 1 }}>LevelUp is giving the students who need help practice before Mon 14 Sep.</Txt></Row>
      </Screen>
    </View>
  );
  const steps = ['Developing', 'Proficient', 'Revision', 'Mastered'];
  const at = lvl >= 4 ? 4 : lvl >= 3 ? 2 : lvl >= 2 ? 1 : 0;
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`Topics · Level ${pos}`} title={topicName(id, tn)} />
      <Screen footer={<Btn title="Practise 3 questions" onPress={() => router.push({ pathname: '/quiz', params: { c: id, mode: 'practice', topic: tn } })} />}>
        <Txt size={13} dim>Taught {taught}</Txt>
        <Rise><Card>
          <LevelChip level={lvl} />
          <Bar value={lvl >= 4 ? 1 : E.barOf(t)} h={8} />
          <Txt size={13} dim>{t.n ? `${t.n} answers · share right of your last ${t.recent.length}: ${Math.round(100 * t.recent.reduce((a, b) => a + b, 0) / Math.max(1, t.recent.length))}%` : 'No answers yet. Your level shows after 3.'}</Txt>
        </Card></Rise>
        <Rise delay={60}><H>You can</H></Rise>
        <Rise delay={100}><Card pad={0} style={{ gap: 0 }}>{ix.topic[tn].kcs.map((k, i) => { const p = E.kcP(s, k), ok = p >= 0.7;
          return <Row key={k} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}><Icon name={ok ? 'check-circle' : 'radio-button-unchecked'} size={20} color={ok ? c.greenText : c.ink3} /><Txt size={14} style={{ flex: 1 }}>{ix.kcs[k].name}</Txt>{ok ? null : <Txt size={12} dim>Not yet</Txt>}</Row>; })}</Card></Rise>
        <Rise delay={160}><H>Path to Mastered</H></Rise>
        <Rise delay={200}><Card>
          <Row gap={4}>{steps.map((x, i) => <React.Fragment key={x}><View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: i < at ? (i === 3 ? c.honey : c.green) : c.sunken }}>{i === 3 ? <Icon name="star" size={16} color={i < at ? c.onHoney : c.ink3} /> : i < at ? <Icon name="check" size={16} color={c.onGreen} /> : null}</View>
            <Txt size={11} dim>{x}</Txt></View></React.Fragment>)}</Row>
          <Txt size={13} dim>{lvl >= 4 ? 'Mastered. It comes back for revision now and then to keep it fresh.' : lvl >= 3 ? `Revise on ${dayLabel(t.recheckDue)} and get it right again: Mastered ★.` : 'Get Proficient first. A week later, one revision right and it\'s Mastered ★.'}</Txt>
        </Card></Rise>
      </Screen>
    </View>
  );
}
