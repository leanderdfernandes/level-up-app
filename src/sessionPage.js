// The ONE session page template (R10-SPEC 10d), shared by app/session.js and app/upcoming.js so they can't drift.
import React from 'react';
import { View } from 'react-native';
import { useTheme } from './theme';
import { List } from './fac';
import { H, Nav, Pill, Press, Row, Rise, Screen, Txt } from './ui';

export const Link = ({ title, onPress }) => { const c = useTheme(); return <Press onPress={onPress} haptic="select" style={{ padding: 14, borderTopWidth: 1, borderColor: c.hair }}><Txt w="m" size={15} color={c.greenText}>{title}</Txt></Press>; };
export const Side = ({ children, green }) => { const c = useTheme(); return green ? <Txt w="m" color={c.greenText}>{children}</Txt> : <Txt size={13} dim style={{ flexShrink: 1, textAlign: 'right' }}>{children}</Txt>; };

// head {code, n, title, pill, tone, sub}; topicsTitle (Planned before class, Covered after); topics/attendance/quizzes: List children; info: [label, value][]; footer: node
export function SessionPage({ head, topicsTitle = 'Planned', topics, attendance, quizzes, info, footer }) {
  const c = useTheme(), Sec = ({ d, h, children }) => <Rise delay={d} style={{ gap: 8 }}><H>{h}</H>{children}</Rise>;
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={head.code} title={`Session ${head.n}`} />
      <Screen footer={footer}>
        <Rise>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}><Txt w="s" size={22} style={{ flexShrink: 1 }}>{head.title}</Txt><Pill text={head.pill} tone={head.tone} /></Row>
          <Txt size={13} dim>{head.sub}</Txt>
        </Rise>
        <Sec d={50} h={topicsTitle}><List>{topics}</List></Sec>
        <Sec d={90} h="Attendance"><List>{attendance}</List></Sec>
        <Sec d={130} h="Quizzes"><List>{quizzes}</List></Sec>
        <Sec d={170} h="About this session"><List>{info.map(([k, v], i) =>
          <Row key={k} style={{ justifyContent: 'space-between', padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair, alignItems: 'flex-start' }}><Txt size={13} dim>{k}</Txt><Txt size={14} style={{ flex: 1, textAlign: 'right' }}>{v}</Txt></Row>)}</List></Sec>
      </Screen>
    </View>
  );
}
