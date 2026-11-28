import React from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bank, COURSES, levelOf, revisionState, topicName, useStore } from '../../src/store';
import { useTheme } from '../../src/theme';
import { Bar, Card, H, Icon, Row, Rise, Screen, SplitBar, Txt } from '../../src/ui';

export default function Me() {
  const { st } = useStore(), c = useTheme(), ins = useSafeAreaInsets(), fac = st.role === 'faculty';
  const rev = revisionState(Object.fromEntries(Object.entries(st.courses).map(([k, v]) => [k, v.s])));
  const split = id => { const { ix } = bank(id), v = [0, 0, 0, 0, 0]; ix.topics.forEach(t => v[[4, 3, 2, 1, 0][levelOf(st.courses[id].s, t.n)]]++); return v; };
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas, paddingTop: ins.top }}>
      <Pressable onPress={() => router.push('/settings')} hitSlop={8} style={{ position: 'absolute', top: ins.top + 8, right: 16, zIndex: 2, width: 44, height: 44, borderRadius: 22, backgroundColor: c.surface, borderWidth: 1, borderColor: c.hair, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="settings" size={22} />
      </Pressable>
      <Screen>
        <Rise><Card style={{ alignItems: 'center', paddingVertical: 22, marginTop: 36 }}>
          <View style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 2, borderColor: c.hair, alignItems: 'center', justifyContent: 'center' }}><Icon name="person-outline" size={38} color={c.ink2} /></View>
          <Txt w="s" size={20}>{fac ? "Prof. Nolan D'Mello" : "Riya D'Souza"}</Txt>
          <Txt size={13} dim style={{ textAlign: 'center' }}>{fac ? 'Assistant Professor · Mechanical Engineering\nFaculty · M.Tech Machine Design' : "B.E. Mechanical Engineering\nSecond year · Roll 23\nMentor · Prof. Nolan D'Mello"}</Txt>
        </Card></Rise>
        {fac ? <>
          <Rise delay={60}><Row gap={28} style={{ paddingHorizontal: 4 }}>{[['2', 'Courses'], ['51', 'Sessions'], ['20', 'Mentees']].map(([n, l]) => <View key={l}><Txt w="s" size={28}>{n}</Txt><Txt size={12} dim>{l}</Txt></View>)}</Row></Rise>
          <H right={<Row gap={4}><Icon name="lock-outline" size={14} color={c.ink2} /><Txt size={12} dim>Only you see levels</Txt></Row>}>Teaching</H>
          <Card pad={0} style={{ gap: 0 }}>{Object.values(COURSES).map((x, i) => <Pressable key={x.id} onPress={() => router.push({ pathname: '/course', params: { c: x.id } })} style={{ padding: 14, gap: 6, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}>
            <Txt w="m">{x.name}</Txt><Txt size={12} dim>{x.code} · {bank(x.id).plan.filter(p => p.day < x.session.day).length} of {bank(x.id).plan.length} sessions held</Txt><SplitBar v={x.id === 'mec' ? [2, 7, 6, 3, 19] : [3, 6, 4, 2, 7]} /></Pressable>)}</Card>
          <H>Events</H>
          <Card pad={0} style={{ gap: 0 }}>{[['Robo Race 2026 · Organiser', '12 Oct'], ['Tech Fest project expo · Judge', '28 Sep']].map(([a, b], i) => <View key={a} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}><Txt w="m">{a}</Txt><Txt size={12} dim>{b}</Txt></View>)}</Card>
        </> : <>
          <Rise delay={60}><Card>
            <Row style={{ justifyContent: 'space-between' }}><Txt dim>Attendance</Txt><Txt w="s" size={30}>84%</Txt></Row>
            <View><Bar value={0.84} delay={200} /><View style={{ position: 'absolute', left: '75%', top: -3, width: 2, height: 14, backgroundColor: c.ink }} /></View>
            <Row style={{ justifyContent: 'space-between' }}><Txt size={12} dim>109 of 130 sessions</Txt><Txt size={12} dim>75% needed</Txt></Row>
            <Txt size={13} color={c.caution}>Mechanics of Solids is at 72%. Attend the next 4 to reach 75%.</Txt>
          </Card></Rise>
          <H>Courses</H>
          <Card pad={0} style={{ gap: 0 }}>{Object.values(COURSES).map((x, i) => { const v = split(x.id);
            return <Pressable key={x.id} onPress={() => router.push({ pathname: '/course', params: { c: x.id } })} style={{ padding: 14, gap: 6, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}>
              <Row style={{ justifyContent: 'space-between' }}><Txt w="m">{x.name}</Txt><Icon name="chevron-right" color={c.ink3} /></Row><Txt size={12} dim>{x.code}</Txt><SplitBar v={v} /><Txt size={12} dim>{v[0]} of {bank(x.id).ix.topics.length} mastered</Txt></Pressable>; })}
            <View style={{ padding: 14, borderTopWidth: 1, borderColor: c.hair }}><Txt w="m">Engineering Mathematics III</Txt><Txt size={12} dim>MAT-201 · Topic levels aren't on for this course yet.</Txt></View>
          </Card>
          <H>Topics mastered</H>
          <Card pad={0} style={{ gap: 0 }}>{rev.mastered.slice(0, 3).map((m, i) => <Row key={m.id + m.n} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}><Icon name="star" color={c.honey} /><View style={{ flex: 1 }}><Txt w="m">{topicName(m.id, m.n)}</Txt><Txt size={12} dim>{COURSES[m.id].name}</Txt></View></Row>)}</Card>
          {rev.mastered.length > 3 ? <Txt size={13} dim>and {rev.mastered.length - 3} more</Txt> : null}
          <Txt size={12} dim>Mastered through revision: right again, days apart. {rev.due.length ? `${rev.due.length} revision${rev.due.length > 1 ? 's' : ''} due.` : ''}</Txt>
        </>}
      </Screen>
    </View>
  );
}
