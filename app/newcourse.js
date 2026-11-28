// The course just set up through the new-course flow. Nothing taught yet, so every topic is planned.
import React from 'react';
import { View } from 'react-native';
import { NEW_COURSE } from '../src/store';
import { useTheme } from '../src/theme';
import { Card, Cover, H, Icon, Nav, Pill, Row, Rise, Screen, Txt } from '../src/ui';

export default function NewCourse() {
  const c = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small="Courses" title={NEW_COURSE.name} />
      <Screen>
        <Rise><Cover glyph={NEW_COURSE.glyph} height={120} /></Rise>
        <Rise delay={60}><Card>
          <Row style={{ justifyContent: 'space-between' }}><Txt w="s" size={17}>Mon 14 Sep · 11:00</Txt><Pill tone="green" text="LevelUp on" /></Row>
          <Txt size={13} dim>First class · Lecture · Room 105 · {NEW_COURSE.students} students</Txt>
        </Card></Rise>
        <H>Units</H>
        <Card pad={0} style={{ gap: 0 }}>{NEW_COURSE.units.map(([u, n, co], i) => <Rise key={u} delay={100 + i * 50}><Row style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}>
          <View style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: c.green, alignItems: 'center', justifyContent: 'center' }}><Txt w="s" size={13} color={c.greenText}>{i + 1}</Txt></View>
          <View style={{ flex: 1 }}><Txt w="m">{u}</Txt><Txt size={12} dim>{n} topics · {co}</Txt></View><Txt size={12} dim>Planned</Txt></Row></Rise>)}</Card>
        <Row gap={6}><Icon name="auto-awesome" size={16} color={c.greenText} /><Txt size={13} dim style={{ flex: 1 }}>After each class you confirm what you covered and the quiz goes out. Levels start from the first quiz.</Txt></Row>
      </Screen>
    </View>
  );
}
