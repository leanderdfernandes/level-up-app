// One question (F-QUESTION): every answer with its count, the thinking behind each wrong one. Ends in Reteach or revise.
import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '../src/theme';
import { Engine, Li, List, push } from '../src/fac';
import { Btn, Card, H, Nav, Pill, Rise, Screen, Txt } from '../src/ui';

const ANS = [
  ['All the area lies in one plane', 16, 'So r² = x² + y² for every bit of area', null, true],
  ['"It works for any shape"', 14, 'Use the formula without knowing where it comes from', 'Meera Shet, Om Patil and 12 more'],
  ['"Only for symmetric shapes"', 7, 'Mix it up with the axes of symmetry', 'Sana Shaikh and 6 more'],
  ['Other', 4, 'No shared pattern'],
];

export default function FQuestion() {
  const c = useTheme(), { c: id = 'mec' } = useLocalSearchParams();
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small="Fri 11 Sep quiz · Q4 of 8" title="Question" />
      <Screen footer={<><Btn title="Reteach or revise" onPress={() => push('/gap', id)} /><Txt size={12} dim style={{ textAlign: 'center' }}>When J = Ix + Iy holds · for the 25 who missed Q4</Txt></>}>
        <Rise><Txt w="s" size={20} style={{ lineHeight: 28 }}>Why does J = Ix + Iy only hold for flat areas?</Txt></Rise>
        <Txt size={13} dim>CO6 · Perpendicular axis theorem · they know when it applies</Txt>
        <Txt size={14}><Txt w="m">39% right.</Txt> Next they'll meet solids, where it fails.</Txt>
        <H>Answers · 41</H>
        <List>{ANS.map(([a, n, why, who, right], i) => <Li key={a} first={!i} title={a} meta={`${why}${who ? `\n${who}` : ''}`} right={<View style={{ alignItems: 'flex-end', gap: 4 }}>{right ? <Pill tone="green" text="Right" /> : null}<Txt w="s" size={16}>{n}</Txt></View>} />)}</List>
        <Engine>Practice on when it holds is going to these 25 now.</Engine>
      </Screen>
    </View>
  );
}
