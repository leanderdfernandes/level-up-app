// After the level-up moment: score by topic, then "Before you go" (feedback + revision dates from the engine).
import React, { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COURSES, dayLabel, E, levelOf, topicName, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { H as HP } from '../src/haptics';
import { Btn, Card, H, LevelChip, Nav, Press, Ring, Row, Rise, Screen, Txt } from '../src/ui';

export default function Result() {
  const { st } = useStore(), c = useTheme(), { c: id = 'mec' } = useLocalSearchParams();
  const co = st.courses[id], q = co.stu.quiz, cfg = COURSES[id];
  const [i, setI] = useState(0), [clear, setClear] = useState(null);
  if (!q) return null;
  const word = q.score === q.total ? 'Spot on' : q.score / q.total >= 0.75 ? 'Strong' : q.score / q.total >= 0.5 ? 'Good start' : 'Every answer counts';
  const back = () => router.dismissTo({ pathname: '/course', params: { c: id } });
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`${cfg.session.label} quiz`} title={`${i + 1} of 2`} onBack={i ? () => setI(0) : back} />
      <Screen key={i} footer={<Btn title={i ? 'Back to course' : "See what's next"} onPress={() => (i ? back() : setI(1))} />}>
        {i === 0 ? <>
          <View style={{ alignItems: 'center', marginTop: 12, gap: 6 }}>
            <Ring value={q.score / q.total} count={q.score} sub={`of ${q.total} right`} size={180} delay={150} duration={900} />
            <Rise delay={900}><Txt w="s" size={22}>{word}</Txt></Rise>
          </View>
          <Rise delay={1000}><H>By topic</H></Rise>
          {q.byTopic.map((t, k) => <Rise key={t.n} delay={1080 + k * 80}><Card>
            <Row style={{ justifyContent: 'space-between' }}><Txt w="m" size={15} style={{ flex: 1 }}>{topicName(id, t.n)}</Txt><Txt w="s">{t.right} of {t.of}</Txt></Row>
            <LevelChip level={levelOf(co.s, t.n)} />
          </Card></Rise>)}
        </> : <>
          <Txt w="s" size={26} style={{ marginTop: 8 }}>Before you go</Txt>
          <Rise><Card>
            <Txt w="m">Was today's class clear?</Txt>
            <Row>{['Yes', 'No'].map(v => <Btn key={v} kind={clear === v ? 'primary' : 'outline'} title={v} onPress={() => { HP.select(); setClear(v); }} style={{ flex: 1, minHeight: 46 }} />)}</Row>
            {clear ? <Rise><Txt size={13} color={c.greenText}>Thanks. {cfg.code === 'MEC-100' ? "Prof. D'Mello" : 'Your teacher'} sees it with the class.</Txt></Rise> : null}
            <Press onPress={() => {}}><Txt size={14} color={c.greenText}>Anything still unclear? Ask a doubt</Txt></Press>
          </Card></Rise>
          <Rise delay={80}><H>What you studied</H></Rise>
          {cfg.quizTopics.map((n, k) => { const x = E.topicState(co.s, n), l = levelOf(co.s, n);
            return <Rise key={n} delay={140 + k * 70}><Card>
              <Row style={{ justifyContent: 'space-between' }}><Txt w="m" size={15} style={{ flex: 1 }}>{topicName(id, n)}</Txt><LevelChip level={l} /></Row>
              <Txt size={13} dim>{l >= 3 && x.recheckDue != null ? `Revise ${dayLabel(x.recheckDue)} to reach Mastered` : 'Practice is waiting in Topics'}</Txt>
            </Card></Rise>; })}
          <Txt size={13} dim>We'll remind you. It takes about 2 minutes.</Txt>
        </>}
      </Screen>
    </View>
  );
}
