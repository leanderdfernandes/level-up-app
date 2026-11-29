// After a readiness check: score, and the earlier topics it checked with their level now (engine).
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { bank, buildsOn, COURSES, current, dayLabel, levelOf, topicName, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { H as HP } from '../src/haptics';
import { Btn, Card, H, LevelChip, Row, Rise, Screen, Txt } from '../src/ui';
import { Ring } from '../src/motion';

export default function WarmDone() {
  const { st } = useStore(), c = useTheme(), { c: id = 'mec', topic, right = '0', of = '0', checked } = useLocalSearchParams();
  const tn = topic ? +topic : current(id).topic, p = bank(id).plan.find(x => x.topic === tn), s = st.courses[id].s;
  const r = +right, n = +of || 1;
  useEffect(() => { const t = setTimeout(() => (r / n >= 0.5 ? HP.win() : null), 1000); return () => clearTimeout(t); }, []);
  return (
    <Screen footer={<Btn title="Back to schedule" onPress={() => router.dismissTo({ pathname: '/course', params: { c: id, tab: 'Schedule' } })} />}>
      <View style={{ alignItems: 'center', gap: 8, marginTop: 40 }}>
        <Ring value={r / n} count={r} sub={`of ${n} right`} size={170} delay={150} duration={800} />
        <Rise delay={850}><Txt w="s" size={24}>{r === n ? "You're ready" : 'Check done'}</Txt></Rise>
        <Rise delay={920}><Txt dim style={{ textAlign: 'center' }}>For {topicName(id, tn)} · {dayLabel(p.day)}, {COURSES[id].time}</Txt></Rise>
      </View>
      <Rise delay={1000}><H>What it checked</H></Rise>
      <Rise delay={1060}><Card pad={0} style={{ gap: 0 }}>{(checked ? checked.split(',').map(Number) : buildsOn(id, s, tn)).map((t, i) => <Row key={t} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair, justifyContent: 'space-between' }}>
        <Txt w="m" size={15} style={{ flex: 1 }}>{topicName(id, t)}</Txt><LevelChip level={levelOf(s, t)} /></Row>)}</Card></Rise>
      <Txt size={13} dim>Your answers count toward these topics, like any quiz.</Txt>
    </Screen>
  );
}
