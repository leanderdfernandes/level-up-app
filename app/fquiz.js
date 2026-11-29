// Faculty quiz result (F-QUIZ): Overall · Questions · Students. Class numbers are story data, not computed.
import React, { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COURSES } from '../src/store';
import { useTheme } from '../src/theme';
import { DIST, Engine, Li, List, Marks, push, QUIZ_TOPICS, topicParams } from '../src/fac';
import { Btn, Card, H, Nav, Row, Rise, Screen, Seg, Txt } from '../src/ui';

const TABS = ['Overall', 'Questions', 'Students'];
const QS = [
  ['Perpendicular axis theorem', '59%', [
    ['CO6', 4, 'Why does J = Ix + Iy only hold for flat areas?', 'they know when it applies', '16 right · 25 wrong'],
    ['CO3', 2, 'How does J compare with Ix and Iy?', 'they can say what it says', '24 right · 17 wrong · 9 chose J = Ix × Iy'],
    ['CO3', 6, 'Ix = 40, Iy = 25 cm⁴. Find J.', 'they can use it', '33 right · 8 wrong']]],
  ['Polar moment of inertia', '63%', [
    ['CO3', 3, 'J of a 10 × 6 cm rectangle about its centre', 'they can find J for a shape', '19 right · 22 wrong · 11 found one axis only'],
    ['CO3', 5, 'J of a solid shaft, diameter 2 cm', 'they can find J for a shape', '23 right · 18 wrong'],
    ['CO3', 1, 'J of a flat area is its second moment about…', 'they know what J measures', '35 right · 6 wrong']]],
  ['Radius of gyration', '65%', [
    ['CO3', 8, 'k of a 10 × 6 cm rectangle about its base', 'they can find k', '22 right · 19 wrong'],
    ['CO6', 7, 'Radius of gyration k is defined as…', 'they know what k means', '31 right · 10 wrong']]],
];
const STU = [['Meera Shet', 'nyonnnyn', '2/8'], ['Om Patil', 'ynnnyynn', '3/8'], ['Clara Dias', 'yynnnynn', '3/8'], ['Sana Shaikh', 'ynynnyyn', '4/8'], ['Aditi Prabhu', 'yynnyyyn', '5/8'], ["Riya D'Souza", 'yyynyyyn', '6/8'], ['Aditya Kamat', 'yyynyyyy', '7/8']];

export default function FQuiz() {
  const c = useTheme(), max = Math.max(...DIST), { c: id = 'mec', tab } = useLocalSearchParams();
  const [t, setT] = useState(TABS.includes(tab) ? tab : 'Overall');
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`${COURSES[id].session.label} session`} title="Quiz" />
      <Screen>
        <Seg tabs={TABS} value={t} onChange={setT} />
        {t === 'Overall' ? <>
          <Txt size={13} dim>8 questions · 3 topics · open till Sat 9 am</Txt>
          <Row gap={12} style={{ paddingVertical: 4 }}>
            <View style={{ flex: 1 }}><Txt w="s" size={28}>41<Txt dim size={15}> of 57</Txt></Txt><Txt size={12} dim>answered · 16 not yet</Txt></View>
            <View style={{ flex: 1 }}><Txt w="s" size={28}>4.9</Txt><Txt size={12} dim>average of 8</Txt></View>
          </Row>
          <H>Understanding after this quiz</H>
          <List>{QUIZ_TOPICS.map((t, i) => <Li key={t.n} first={!i} title={t.name} meta={t.meta} v={t.split} onPress={() => router.push({ pathname: '/topic', params: topicParams(id, t) })} />)}</List>
          <Txt size={12} dim>Proficient · Developing · Emerging · grey = not answered yet</Txt>
          <H>Scores</H>
          <View style={{ gap: 8 }}>
            <Row gap={6} style={{ alignItems: 'flex-end', height: 90 }}>{DIST.map((v, i) => <Rise key={i} delay={i * 40} dy={20} style={{ flex: 1 }}><View style={{ height: Math.max(2, (v / max) * 80), backgroundColor: c.greenTint, borderRadius: 4 }} /></Rise>)}</Row>
            <Row gap={6}>{DIST.map((_, i) => <Txt key={i} size={11} dim style={{ flex: 1, textAlign: 'center' }}>{i}</Txt>)}</Row>
            <Txt size={12} dim>Students by number of questions right</Txt>
          </View>
          <H>Needs you</H>
          <Card style={{ borderColor: c.caution }}>
            <Txt size={14}>They can use J = Ix + Iy but not say when it holds. <Txt w="m">25 of 41 missed Q4.</Txt></Txt>
            <Btn kind="outline" title="Reteach or revise" onPress={() => push('/gap', id)} />
            <Txt size={12} dim>Everyone else gets practice on their own gaps. Revision for the Proficient goes out on its own.</Txt>
          </Card>
        </> : null}
        {t === 'Questions' ? <>
          {QS.map(([nm, pc, qs]) => <View key={nm} style={{ gap: 8 }}>
            <Row style={{ justifyContent: 'space-between', marginTop: 4 }}><Txt w="s" size={16}>{nm}</Txt><Txt w="s">{pc}</Txt></Row>
            <List>{qs.map(([co, q, text, checks, res], i) => <Li key={q} first={!i} title={`Q${q} · ${text}`} meta={`${co} · Checks: ${checks}\n${res}`} onPress={q === 4 ? () => push('/fquestion', id) : undefined} />)}</List>
          </View>)}
          <Txt size={12} dim>Hardest first within each topic · of 41 who answered</Txt>
        </> : null}
        {t === 'Students' ? <>
          <Txt size={13} dim>41 answered · lowest score first</Txt>
          <List>
            {STU.map(([nm, m, sc], i) => <Li key={nm} first={!i} title={nm} onPress={() => push('/answers', id)} right={<Row gap={10}><Marks m={m} /><Txt w="s" size={14}>{sc}</Txt></Row>} />)}
            <Li title="34 more" />
          </List>
          <Txt size={12} dim>Green right · red wrong · grey skipped. Marks run Q1 to Q8, left to right.</Txt>
          <Engine>16 present haven't answered yet. LevelUp reminds them before Sat 9 am.</Engine>
        </> : null}
      </Screen>
    </View>
  );
}
