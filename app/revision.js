// Revision: one place for every course. The engine's recheck: a topic Proficient a week ago, all skills proven,
// answered right again = Mastered ★. "Level up now" runs everything due.
import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { COURSES, revisionState, topicName, useStore, weekActivity } from '../src/store';
import { useTheme } from '../src/theme';
import { Btn, Card, H, Icon, LevelChip, Nav, Pill, Row, Rise, Screen, Txt } from '../src/ui';

export default function Revision() {
  const { st } = useStore(), c = useTheme();
  const rev = revisionState(Object.fromEntries(Object.entries(st.courses).map(([k, v]) => [k, v.s])));
  const week = weekActivity(Object.fromEntries(Object.entries(st.courses).map(([k, v]) => [k, v.s]))).filter(Boolean).length;
  const go = () => router.push({ pathname: '/quiz', params: { c: rev.due[0].id, mode: 'revision' } });
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small="All courses" title="Revision" />
      <Screen>
        <Rise><Card pad={18} style={{ gap: 10 }}>
          <Pill tone="honey" icon="local-fire-department" text={`${week} day${week === 1 ? '' : 's'} this week`} />
          <Txt w="s" size={26} style={{ lineHeight: 32 }}>{rev.due.length ? 'Ready to level up?' : 'All caught up'}</Txt>
          <Txt dim>{rev.due.length ? `${rev.due.length} topic${rev.due.length > 1 ? 's are' : ' is'} one revision from Mastered · about ${rev.due.length * 2} min` : 'Your next revision is coming up below.'}</Txt>
          {rev.due.length ? <Row gap={8}><LevelChip level={3} /><Icon name="arrow-forward" size={16} color={c.ink2} /><LevelChip level={4} /></Row> : null}
          {rev.due.length ? <Btn title="Level up now" onPress={go} style={{ marginTop: 6 }} /> : null}
        </Card></Rise>
        <Txt size={13} dim>Get a topic right again, a week after you reach Proficient, and it's Mastered.</Txt>
        {rev.due.length ? <><H>Due now</H>{rev.due.map((d, i) => <Rise key={d.id + d.n} delay={60 + i * 60}><Card onPress={go} haptic="select" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}><Txt w="m">{topicName(d.id, d.n)}</Txt><Txt size={13} dim>{COURSES[d.id].name}</Txt><Txt size={13} color={c.greenText}>Right this time and it's Mastered ★</Txt></View>
          <Icon name="chevron-right" color={c.ink3} /></Card></Rise>)}</> : null}
        {rev.soon.length ? <><H>Coming up</H><Card pad={0} style={{ gap: 0 }}>
          {rev.soon.slice(0, 4).map((d, i) => <Row key={d.id + d.n} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}>
            <View style={{ flex: 1 }}><Txt w="m" size={15}>{topicName(d.id, d.n)}</Txt><Txt size={12} dim>{COURSES[d.id].name}</Txt></View><Txt size={13} dim>{d.label}</Txt></Row>)}
        </Card></> : null}
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Icon name="star" color={c.honey} /><Txt w="m" style={{ flex: 1 }}>Mastered this term · {rev.mastered.length}</Txt></Card>
      </Screen>
    </View>
  );
}
