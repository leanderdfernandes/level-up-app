import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { bank, COURSES, dayLabel, NEW_COURSE, useStore, weekActivity } from '../../src/store';

const nextClass = id => { const cur = COURSES[id].session; if (cur.isToday) return `today ${COURSES[id].time} · ${COURSES[id].room}`; const n = bank(id).plan.find(p => p.day > cur.day); return n ? `next class ${dayLabel(n.day)}, ${COURSES[id].time}` : 'term finished'; };
import { useTheme } from '../../src/theme';
import { RevisionRow, runAction, sessionAction } from '../../src/session';
import { Bar, Btn, Card, Cover, H, Icon, Nav, Pill, Row, Rise, Screen, Txt } from '../../src/ui';

const open = id => router.push({ pathname: '/course', params: { c: id } });

export default function Courses() {
  const { st } = useStore(), c = useTheme();
  if (st.role === 'faculty') return (
    <View style={{ flex: 1 }}>
      <Nav back={false} title="Courses" small="2026–27 · Odd semester" />
      <Screen>
        {Object.values(COURSES).map((x, i) => (
          <Rise key={x.id} delay={i * 70}>
            <Card onPress={() => open(x.id)} haptic="select" pad={0} style={{ overflow: 'hidden', gap: 0 }}>
              <Cover id={x.id} glyph={x.glyph} height={120} radius={0} />
              <View style={{ padding: 14, gap: 2 }}>
                <Txt w="s" size={17}>{x.name}</Txt>
                <Txt size={13} dim>{x.code} · {x.students} students</Txt>
                <Txt size={13}>Next class {nextClass(x.id).replace(/^next class /, '')}</Txt>
                <Txt size={12} dim={2}>{bank(x.id).plan.filter(p => p.day < x.session.day).length} of {bank(x.id).plan.length} sessions held</Txt>
              </View>
            </Card>
          </Rise>
        ))}
        {st.newCourse ? (
          <Rise><Card onPress={() => router.push('/newcourse')} haptic="select" pad={0} style={{ overflow: 'hidden', gap: 0 }}>
            <Cover glyph={NEW_COURSE.glyph} height={96} radius={0} />
            <View style={{ padding: 14, gap: 2 }}>
              <Row style={{ justifyContent: 'space-between' }}><Txt w="s" size={17}>{NEW_COURSE.name}</Txt><Pill tone="green" text="LevelUp on" /></Row>
              <Txt size={13} dim>{NEW_COURSE.code} · {NEW_COURSE.students} students</Txt>
              <Txt size={13}>First class {NEW_COURSE.firstClass}</Txt>
            </View>
          </Card></Rise>
        ) : (
          <Card onPress={() => router.push('/setup')} haptic="select" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderStyle: 'dashed', borderColor: c.strong }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.greenZone, alignItems: 'center', justifyContent: 'center' }}><Icon name="add" color={c.greenText} /></View>
            <View style={{ flex: 1 }}><Txt w="m">Add a course</Txt><Txt size={13} dim>{NEW_COURSE.name} · {NEW_COURSE.code} isn't set up yet</Txt></View>
            <Icon name="chevron-right" color={c.ink3} />
          </Card>
        )}
      </Screen>
    </View>
  );

  const tiles = [...Object.values(COURSES), { id: 'fluid', name: 'Fluid Mechanics', code: 'MEC-202', glyph: 'water-drop', dead: true }];
  return (
    <View style={{ flex: 1 }}>
      <Nav back={false} title="Courses" small="Sem 3 · Jul–Nov 2026" right={<View style={{ marginRight: 12 }}><Pill tone="honey" icon="local-fire-department" text={`${weekActivity(Object.fromEntries(Object.entries(st.courses).map(([k, v]) => [k, v.s]))).filter(Boolean).length} days this week`} /></View>} />
      <Screen>
        <RevisionRow st={st} />
        <H>Your courses</H>
        {tiles.map((x, i) => {
          const a = x.dead ? null : sessionAction(st, x.id), ph = x.dead ? null : st.courses[x.id].stu.phase;
          const live = ['before', 'class', 'ending'].includes(ph), marked = ['marked', 'quiz', 'done'].includes(ph);
          const next = x.dead ? 'next class Tue 10:00' : nextClass(x.id);
          return (
            <Rise key={x.id} delay={i * 70}>
              <Card onPress={() => !x.dead && open(x.id)} haptic={x.dead ? undefined : 'select'} pad={12} style={{ height: 262 }}>
                <Cover id={x.id} glyph={x.glyph} height={108} badge={ph === 'quiz' ? 'Quiz · 8 Qs' : null} />
                <View style={{ paddingHorizontal: 4, flex: 1 }}>
                  <Txt w="s" size={17}>{x.name}</Txt>
                  <Txt size={13} dim>{x.code} · {next}</Txt>
                </View>
                {marked && x.id === 'mec'
                  ? <Row style={{ minHeight: 48, justifyContent: 'center' }}><Icon name="check-circle" size={20} color={c.greenText} /><Txt w="m" color={c.greenText}>Marked · 9:57</Txt></Row>
                  : <Btn title="Mark attendance" icon="bluetooth" kind={live ? 'primary' : 'outline'} onPress={() => !x.dead && (live ? runAction(a, x.id) : open(x.id))} style={{ minHeight: 48 }} />}
              </Card>
            </Rise>
          );
        })}
      </Screen>
    </View>
  );
}
