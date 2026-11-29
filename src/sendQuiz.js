// F-PRACTICE and F-REVISE share ONE form (R10f A6): Practice · Revision seg, Who (radio), How many (tri), one engine line.
// Send sets course flag practiceSent / revisionSent and goes back.
import React, { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COURSES, setCourse, topicName, useStore } from './store';
import { H as HP } from './haptics';
import { useTheme } from './theme';
import { Engine, Li, List } from './fac';
import { Btn, H, Icon, Nav, Press, Row, Screen, Seg, Txt } from './ui';

export default function SendQuiz({ mode }) {
  const { update } = useStore(), c = useTheme(), p = useLocalSearchParams(), { c: id = 'mec', n, title } = p, cfg = COURSES[id], rev = mode === 'Revision', mec = id === 'mec';
  const who = rev
    ? [...(mec ? [['The 25 who missed Q4', 25]] : []), mec ? ['The 26 not yet Proficient', 26] : ['Students not yet Proficient', Math.round(cfg.students * 0.4)], mec ? ['Everyone · 41', 41] : [`Everyone · ${cfg.students}`, cfg.students]]
    : [mec ? ['The 26 not yet Proficient', 26] : ['Students not yet Proficient', Math.round(cfg.students * 0.4)], mec ? ['Everyone · 57', 57] : [`Everyone · ${cfg.students}`, cfg.students]];
  const [w, setW] = useState(0), [k, setK] = useState(5), to = who[w][1];
  const send = () => { HP.win(); setCourse(update, id, co => ({ ...co, [rev ? 'revisionSent' : 'practiceSent']: rev ? { k, to, t: n ? +n : p.from === 'gap' ? 17 : null } : { n: k, to } })); router.back(); };
  const small = rev ? (p.from === 'gap' ? 'Perpendicular axis theorem' : title || (n ? topicName(id, +n) : cfg.code)) : cfg.code;
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={small} title="Send a quiz" />
      <Screen footer={<><Btn title={rev ? `Send revision to ${to}` : `Send practice quiz to ${to}`} onPress={send} />{rev ? <Txt size={12} dim style={{ textAlign: 'center' }}>Due Sun 13 Sep</Txt> : null}</>}>
        <Seg tabs={['Practice', 'Revision']} value={mode} onChange={v => router.replace({ pathname: v === 'Revision' ? '/revise' : '/practice', params: p })} />
        <Txt size={13} dim>{rev ? 'Revision: questions on what they got wrong.' : "Practice: new questions on today's topics."}</Txt>
        <H>Who</H>
        <List>{who.map(([t], i) => <Li key={t} first={!i} title={t} noChev onPress={() => { HP.select(); setW(i); }} right={<Icon name={w === i ? 'radio-button-checked' : 'radio-button-unchecked'} color={w === i ? c.greenText : c.ink3} />} />)}</List>
        <H>How many</H>
        <Row gap={8}>{[5, 8, 10].map(x => <View key={x} style={{ flex: 1 }}><Press haptic="select" onPress={() => setK(x)} style={{ minHeight: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: k === x ? c.greenZone : c.sunken }}><Txt w="m" color={k === x ? c.greenText : c.ink}>{x}</Txt></Press></View>)}</Row>
        <Engine>On top of the practice LevelUp already gives each student.</Engine>
      </Screen>
    </View>
  );
}
