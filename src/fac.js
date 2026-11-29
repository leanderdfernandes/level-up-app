// Shared bits of the faculty quiz-result lanes (fquiz, fquestion, answers, gap, ready). Class numbers are story data.
import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from './theme';
import { Card, Icon, Press, Row, SplitBar, Txt } from './ui';

// Fri 11 Sep quiz: the three topics it covered, each with its bank topic n and the class split after the quiz (story data).
// split = [Mastered, Proficient, Developing, Emerging, Not answered yet]; skills = % right per skill in bank order.
export const QUIZ_TOPICS = [
  { n: 18, name: 'Polar moment of inertia', split: [0, 15, 14, 12, 16], meta: '15 Proficient · 26 not yet', skills: [85, 51], prof: 15 },
  { n: 17, name: 'Perpendicular axis theorem', split: [0, 14, 15, 12, 16], meta: '14 Proficient · 27 not yet', skills: [80, 39], prof: 14 },
  { n: 16, name: 'Radius of gyration', split: [0, 9, 18, 14, 16], meta: '9 Proficient · New today', skills: [76, 54, 61], prof: 9 },
];
export const DIST = [0, 1, 3, 5, 8, 9, 7, 5, 3];
// Fri 11 Sep session page story (after class). Student levels are fallbacks: 3 Proficient, 2 Developing.
export const STORY = {
  pill: { daybefore: 'Tomorrow', before: 'Starts in 10 min', class: 'In class', ending: 'In class', scanning: 'In class', marked: 'Ended', quiz: 'Quiz open till Sat 9 am', done: 'Ended' },
  prof: "Prof. Nolan D'Mello", cos: ['CO3', 'CO6'], plan: 'Session 18 of 42', points: 3,
  att: { none: ['Not taken yet', 'Taken at the end of class'], fac: ['57 of 60 present', '3 absent · 95%'], stu: ['You were present', 'Marked 9:57 am · class 57 of 60 · your course attendance 92%'] },
  ready: { // readiness check row, faculty: [meta, right]
    fac: { unsent: ['30 not ready on what this builds on', 'Not sent'], sent: ['Builds on Second moment of area · 19 of 30 ready now', '27 of 30 took it'] },
    stu: '1 question on Second moment of area',
  },
  quiz: { // class quiz row meta
    fac: { before: 'Goes out when you confirm topics', send: 'Confirm what you covered, then send', open: '8 questions · 31 of 57 answered · open till Sat 9 am', done: '8 questions · 41 of 57 answered · avg 4.9 of 8', pct: '61%', miss: '25 missed Q4 · ', plan: 'Reteach or revise', added: 'Reteach added · Mon 14 Sep' },
    stu: { before: 'Opens after class', open: '8 questions · about 9 min' },
  },
  practice: { fac: ['Practice · 5 questions', 'To the 26 not yet Proficient'], stu: ['Practice · 5 questions', "On today's topics · any time"] },
  topics: [0, 1, 2], // QUIZ_TOPICS indexes taught today
  absent: [4, 11, 38],
};
export const topicParams = (c, t) => ({ c, n: t.n, title: t.name, date: 'today', pos: t.n });
export const push = (pathname, c, extra) => router.push({ pathname, params: { c, ...extra } });

// A hairline row inside a List: title, meta, optional level bar + right slot, chevron when tappable.
export function Li({ title, meta, v, right, onPress, first, caution, note, noChev }) {
  const c = useTheme();
  return (
    <Press onPress={onPress} disabled={!onPress} haptic="select" style={{ padding: 14, borderTopWidth: first ? 0 : 1, borderColor: c.hair, gap: 6 }}>
      <Row gap={8}>
        <View style={{ flex: 1, gap: 2 }}><Txt w="m" size={15}>{title}</Txt>{meta ? <Txt size={12} dim={!caution} color={caution ? c.caution : undefined}>{meta}</Txt> : null}{note}</View>
        {right}
        {onPress && !noChev ? <Icon name="chevron-right" color={c.ink3} /> : null}
      </Row>
      {v ? <SplitBar v={v} h={6} /> : null}
    </Press>
  );
}
export const List = ({ children }) => <Card pad={0} style={{ gap: 0 }}>{children}</Card>;

// One mark per question: 'y' right, 'n' wrong, 'o' skipped.
export function Marks({ m }) {
  const c = useTheme(), col = { y: c.green, n: c.neg, o: c.strong };
  return <Row gap={3}>{m.split('').map((k, i) => <View key={i} style={{ width: 14, height: 6, borderRadius: 3, backgroundColor: col[k] }} />)}</Row>;
}

export const Engine = ({ children }) => { const c = useTheme(); return <Row gap={6} style={{ alignItems: 'flex-start' }}><Icon name="auto-awesome" size={16} color={c.greenText} /><Txt size={13} dim style={{ flex: 1 }}>{children}</Txt></Row>; };
