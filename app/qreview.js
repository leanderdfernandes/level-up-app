// Faculty quiz review: the 8 questions the engine sets for a student starting fresh today (real bank items).
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { CLASS_N, COURSES, E, nextClassItem, TODAY, topicName } from '../src/store';
import { Card, H, Nav, Pill, Row, Rise, Screen, Txt } from '../src/ui';

const plain = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\[\[\w+\]\]/g, '___').replace(/\s+/g, ' ').trim();
const CHECKS = { recall: 'they know what it means', do: 'they can use it', why: 'they can explain why', new: 'they can use it somewhere new' };

export default function QReview() {
  const { c: id = 'mec' } = useLocalSearchParams(), cfg = COURSES[id];
  const qs = useMemo(() => {
    let s = { ...E.freshState(), today: TODAY }; const asked = [];
    for (let i = 0; i < CLASS_N; i++) {
      const p = nextClassItem(id, s, asked);
      asked.push({ item: p.item.id, kc: p.item.kc, ok: true, it: p.item, tn: p.topic });
      s = { ...s, seen: { ...s.seen, [p.item.id]: TODAY }, answers: [...s.answers, { item: p.item.id }] }; // so the engine avoids repeat looks
    }
    return asked;
  }, []);
  const cos = qs.reduce((m, q) => ({ ...m, [q.it.co]: (m[q.it.co] || 0) + 1 }), {});
  return (
    <View style={{ flex: 1 }}>
      <Nav small={`${cfg.session.label} · quiz`} title="Review questions" />
      <Screen>
        <Txt w="s" size={18}>8 questions · about 9 min</Txt>
        <Row style={{ flexWrap: 'wrap' }}>{Object.entries(cos).map(([co, n]) => <Pill key={co} text={`${co} · ${n} question${n > 1 ? 's' : ''}`} />)}</Row>
        <Txt size={13} dim>Each question checks one skill, from recalling to explaining why, and is tagged to a course outcome.</Txt>
        {cfg.quizTopics.map(tn => <View key={tn} style={{ gap: 8 }}>
          <H>{topicName(id, tn)}</H>
          {qs.map((q, i) => (q.tn !== tn ? null : (
            <Rise key={q.item} delay={i * 40}><Card>
              <Row style={{ justifyContent: 'space-between' }}><Txt w="m" size={13}>Q{i + 1}</Txt><Pill text={q.it.co} /></Row>
              <Txt size={14}>{plain(q.it.stem)}</Txt>
              <Txt size={12} dim>Checks: {CHECKS[q.it.depth]}</Txt>
            </Card></Rise>
          )))}
        </View>)}
      </Screen>
    </View>
  );
}
