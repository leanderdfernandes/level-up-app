// One topic. Student: own level from the engine, what I can do (skill estimates), path to Mastered, practice.
// Faculty: the class split on this topic (story data).
import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { bank, dayLabel, E, levelOf, topicName, useStore } from '../src/store';
import { useTheme, LEVEL_NAMES } from '../src/theme';
import { Bar, Btn, Card, H, Icon, LevelChip, Nav, Row, Rise, Screen, SplitBar, Txt } from '../src/ui';
import { QUIZ_TOPICS } from '../src/fac';

export default function Topic() {
  const { st } = useStore(), c = useTheme(), { c: id = 'mec', n, date, pos, title } = useLocalSearchParams();
  const tn = +n, s = st.courses[id].s, lvl = levelOf(s, tn), t = E.topicState(s, tn), { ix } = bank(id);
  const taught = date === 'today' ? 'Fri 11 Sep' : date;
  // "Topic N" counts within its unit, as on the map, whichever screen opened it
  const { plan } = bank(id), u = plan.find(x => x.topic === tn)?.unit, idx = plan.filter(x => x.unit === u).findIndex(x => x.topic === tn), num = idx >= 0 ? idx + 1 : pos;
  // class data: today's quiz topics have their own story numbers; any other topic uses the course-wide default
  const ct = QUIZ_TOPICS.find(x => x.n === tn && date === 'today') || { split: [2, 13, 18, 8, 0], skills: [78, 66, 39], prof: 13 };
  const splitLine = ['Mastered ★', 'Proficient', 'Developing', 'Emerging'].map((w, i) => ct.split[i] ? `${ct.split[i]} ${w}` : null).filter(Boolean).join(' · ');
  if (st.role === 'faculty') return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`Topics · Topic ${num}`} title={title || topicName(id, tn)} />
      <Screen footer={<Btn title="Send revision to 26" onPress={() => router.push({ pathname: '/revise', params: { c: id, n: tn, title: title || topicName(id, tn) } })} />}>
        <Txt size={13} dim>Taught {taught} · 41 answered</Txt>
        <Rise><Card><SplitBar v={ct.split} h={10} /><Txt size={13}>{splitLine}</Txt><Txt size={13} dim>{41 - ct.split[0] - ct.split[1]} of 41 not yet Proficient</Txt></Card></Rise>
        <H>Revision</H>
        <Card>{st.courses[id].revisionSent?.t === tn ? <><Txt w="m">Sent · due Sun 13 Sep</Txt><Txt size={13} dim>To {st.courses[id].revisionSent.to} · {st.courses[id].revisionSent.k} questions</Txt></> : <><Txt w="m">Goes out on its own · Wed 16 Sep</Txt><Txt size={13} dim>To the 26 not yet Proficient</Txt></>}</Card>
        <Row gap={6}><Icon name="auto-awesome" size={16} color={c.greenText} /><Txt size={13} dim style={{ flex: 1 }}>LevelUp is giving the 26 not yet Proficient practice before Mon 14 Sep.</Txt></Row>
      </Screen>
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`Topics · Topic ${num}`} title={topicName(id, tn)} />
      <Screen footer={<Btn title="Practice 3 questions" onPress={() => router.push({ pathname: '/quiz', params: { c: id, mode: 'practice', topic: tn } })} />}>
        <Txt size={13} dim>Taught {taught}</Txt>
        <Rise><Card>
          <LevelChip level={lvl} />
          <Bar value={lvl / 4} h={8} />
          {t.n ? null : <Txt size={13} dim>No answers yet. Your level shows after 3.</Txt>}
        </Card></Rise>
        <Row gap={6}><Icon name="auto-awesome" size={16} color={c.greenText} /><Txt size={13} dim style={{ flex: 1 }}>LevelUp picks practice questions from what you're working on.</Txt></Row>
      </Screen>
    </View>
  );
}
