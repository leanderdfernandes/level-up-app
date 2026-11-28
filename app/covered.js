// After attendance: what did you cover? Confirm → the quiz goes out (phase: quiz open).
import React, { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COURSES, setPhase, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { Btn, Card, H, Icon, Nav, Row, Rise, Screen, Seg, Txt } from '../src/ui';

const MOVE = { Partly: 'The rest moves to the next class', 'Not covered': 'Moves to the next class · the quiz waits for it' };

export default function Covered() {
  const { st, update } = useStore(), c = useTheme(), { c: id = 'mec' } = useLocalSearchParams(), cfg = COURSES[id];
  const [state, setState] = useState(cfg.planned.map(() => 'Covered'));
  const send = () => { setPhase(update, id, 'fac', 'quiz', { rec: false }); router.replace({ pathname: '/sent', params: { c: id } }); };
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`${cfg.session.label} · ${cfg.session.range}`} title="What did you cover?" />
      <Screen footer={<><Btn title="Send quiz to the 57 present" onPress={send} /><Txt size={12} dim style={{ textAlign: 'center' }}>Open till Sat 9 am</Txt></>}>
        {st.courses[id].fac.rec ? <Row><Icon name="auto-awesome" size={18} color={c.greenText} /><Txt size={13} color={c.greenText}>From your recording</Txt></Row> : null}
        <H>Today's topic</H>
        {cfg.planned.map((p, i) => (
          <Rise key={p.name} delay={i * 60}><Card>
            <Txt w="m">{p.name}</Txt>
            <Seg tabs={['Covered', 'Partly', 'Not covered']} value={state[i]} onChange={v => setState(s => s.map((x, j) => (j === i ? v : x)))} />
            {MOVE[state[i]] ? <Txt size={12} dim>{MOVE[state[i]]}</Txt> : null}
          </Card></Rise>
        ))}
        <Card onPress={() => router.push({ pathname: '/qreview', params: { c: id } })} haptic="select">
          <Row style={{ justifyContent: 'space-between' }}><Txt w="m">Quiz</Txt><Txt w="m" color={c.greenText}>Review questions ›</Txt></Row>
          <Txt size={13} dim>8 questions on {cfg.planned[0].name} · one quiz for this session</Txt>
        </Card>
      </Screen>
    </View>
  );
}
