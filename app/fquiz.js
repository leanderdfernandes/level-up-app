// Faculty quiz result (F-QUIZ · Overall). Class numbers are story data, not computed.
import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { COURSES } from '../src/store';
import { useTheme } from '../src/theme';
import { Bar, Btn, Card, H, Nav, Row, Rise, Screen, Txt } from '../src/ui';

const DIST = [0, 1, 3, 5, 8, 9, 7, 5, 3];

export default function FQuiz() {
  const c = useTheme(), max = Math.max(...DIST), { c: id = 'mec' } = useLocalSearchParams();
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`${COURSES[id].session.label} session`} title="Quiz" />
      <Screen>
        <Txt size={13} dim>8 questions · 1 topic · open till Sat 9 am</Txt>
        <Row gap={12}>
          <Card style={{ flex: 1 }}><Txt w="s" size={28}>41<Txt dim size={15}> /57</Txt></Txt><Txt size={12} dim>answered · 16 not yet</Txt></Card>
          <Card style={{ flex: 1 }}><Txt w="s" size={28}>4.9</Txt><Txt size={12} dim>average of 8</Txt></Card>
        </Row>
        <H>% right</H>
        <Card>
          {[[COURSES[id].planned[0].name, 61, '8 questions · hardest: Q4, 39%']].map(([t, v, s], i) => (
            <View key={t} style={{ gap: 4, marginBottom: 6 }}><Row style={{ justifyContent: 'space-between' }}><Txt w="m" size={14}>{t}</Txt><Txt w="s">{v}%</Txt></Row><Bar value={v / 100} h={6} delay={i * 90} /><Txt size={12} dim>{s}</Txt></View>
          ))}
        </Card>
        <H>Scores</H>
        <Card>
          <Row gap={6} style={{ alignItems: 'flex-end', height: 90 }}>{DIST.map((v, i) => <Rise key={i} delay={i * 40} dy={20} style={{ flex: 1 }}><View style={{ height: Math.max(2, (v / max) * 80), backgroundColor: c.greenTint, borderRadius: 4 }} /></Rise>)}</Row>
          <Row gap={6}>{DIST.map((_, i) => <Txt key={i} size={11} dim style={{ flex: 1, textAlign: 'center' }}>{i}</Txt>)}</Row>
          <Txt size={12} dim>Students by number of questions right</Txt>
        </Card>
        <Card>
          <Txt size={14}>They can do the method. Explaining why and when is where they drop.</Txt>
          <Btn kind="outline" title="Plan a reteach · 10 min" onPress={() => {}} />
          <Txt size={12} dim>25 of 41 missed Q4, when J = Ix + Iy holds</Txt>
        </Card>
      </Screen>
    </View>
  );
}
