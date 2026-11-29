// One student's answers (F-ANSWERS), shown for Riya. Story data.
import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '../src/theme';
import { Engine, Li, List, push } from '../src/fac';
import { Card, H, Icon, LevelChip, Nav, Pill, Rise, Row, Screen, Txt } from '../src/ui';

const LV = [['Polar moment of inertia', 'New today', 3], ['Perpendicular axis theorem', 'New today · missed when it holds', 3], ['Radius of gyration', 'New today', 2]];
const QA = [
  ['Q1 · J is the second moment about…'], ['Q2 · How J compares with Ix and Iy'], ['Q3 · J of a 10 × 6 cm rectangle'],
  ['Q4 · Why J = Ix + Iy holds only for flat areas', 'Chose "It works for any shape": uses the formula without the idea'],
  ['Q5 · J of a solid shaft'], ['Q6 · Find J from Ix and Iy'], ['Q7 · What k means'],
  ['Q8 · k of a rectangle about its base', 'Took k about the centre, not the base'],
];

export default function Answers() {
  const c = useTheme(), { c: id = 'mec' } = useLocalSearchParams();
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small="Fri 11 Sep quiz" title="Riya D'Souza" />
      <Screen>
        <Rise><Txt w="s" size={26} style={{ lineHeight: 32 }}>6 of 8 right</Txt><Txt size={13} dim>Roll 23 · answered at 6:14 pm · about 8 min</Txt></Rise>
        <H>Her levels after this quiz</H>
        <List>{LV.map(([t, s, l], i) => <Li key={t} first={!i} title={t} meta={s} right={<LevelChip level={l} />} />)}</List>
        <H>Her answers</H>
        <List>{QA.map(([q, why], i) => <Li key={q} first={!i} title={q} meta={why} right={why ? <Pill tone="neg" text="Wrong" /> : <Pill tone="green" text="Right" />} />)}</List>
        <Engine>She gets 2 practice questions on these before Mon 14 Sep.</Engine>
        <Card onPress={() => push('/student', id, { roll: 23 })} haptic="select">
          <Row style={{ justifyContent: 'space-between' }}><Txt w="m">Riya across the course</Txt><Icon name="chevron-right" color={c.ink3} /></Row>
          <Txt size={13} dim>10 of 41 topics Mastered · attendance 92%</Txt>
        </Card>
      </Screen>
    </View>
  );
}
