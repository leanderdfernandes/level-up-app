// After the level-up moment, three beats as designed (DM-HS-06b/c/d): Score → Week (streak) → Before you go.
// Flow: Finish quiz → Level-up (bee + levels) → Score → Week → Before you go → Back to course.
import React, { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { bank, COURSES, current, dayLabel, E, levelOf, topicName, useStore, weekActivity } from '../src/store';
import { useTheme, F, LEVEL_NAMES } from '../src/theme';
import { H as HP, play } from '../src/haptics';
import { Bar, BeeFlight, Btn, Card, Icon, LevelChip, Row, Rise, Screen, Txt } from '../src/ui';
import { CountUp, PopIn, RiseIn, Ring } from '../src/motion';

export default function Result() {
  const { st } = useStore(), c = useTheme(), { c: id = 'mec', mode } = useLocalSearchParams();
  const revision = mode === 'revision';
  const [step, setStep] = useState(revision ? 1 : 0); // a revision goes straight to the week
  const q = st.courses[id].stu.quiz;
  if (!q && !revision) return null;
  const back = () => router.dismissTo({ pathname: '/course', params: { c: id, tab: 'Schedule' } }); // every quiz ends on the course schedule
  const next = () => { HP.select(); setStep(step + 1); };
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Screen key={step} footer={revision ? <Btn title="Back to schedule" onPress={back} /> : step < 2 ? <Btn title="Continue" onPress={next} /> : <BeforeFooter id={id} back={back} />}>
        <Pressable onPress={back} hitSlop={10} style={{ width: 44, height: 44, justifyContent: 'center', marginTop: 24 }} accessibilityLabel="Close"><Icon name="close" /></Pressable>
        {step === 0 ? <Score q={q} id={id} /> : step === 1 ? <Week st={st} /> : <Before st={st} id={id} q={q} />}
      </Screen>
    </View>
  );
}

// DM-HS-06b: the ring draws (honey, 1100 @200) while the count runs (900 out @200); headline rises @900, sub @1000.
function Score({ q, id }) {
  const word = q.score === q.total ? 'Spot on' : q.score / q.total >= 0.75 ? 'Strong quiz' : q.score / q.total >= 0.5 ? 'Good start' : 'Every answer counts';
  return (
    <View style={{ alignItems: 'center', marginTop: 56 }}>
      <Ring value={q.score / q.total} count={q.score} suffix={`/ ${q.total}`} sub="right" size={200} delay={200} duration={1100} countDur={900} onClose={() => HP.snap()} />
      <RiseIn delay={900}><Txt w="s" size={30} style={{ lineHeight: 38, marginTop: 28, letterSpacing: -0.4 }}>{word}</Txt></RiseIn>
      <RiseIn delay={1000}><Txt dim style={{ marginTop: 6 }}>On {topicName(id, COURSES[id].quizTopics[0])} from today</Txt></RiseIn>
    </View>
  );
}

// DM-HS-06c: the flame pops (640 pop @150), the count ticks up to today's total (500 out @700), headline rises @900,
// the week rises @1000 with the earlier days already checked, and only TODAY pops in (640 pop @1000): your week grew today.
function Week({ st }) {
  const c = useTheme(), days = weekActivity(Object.fromEntries(Object.entries(st.courses).map(([k, v]) => [k, v.s])));
  const today = 4, n = days.filter(Boolean).length; // Fri 11 Sep
  useEffect(() => play([[1000 + 260, 'win']]), []); // on today's pop peak
  return (
    <View style={{ alignItems: 'center', gap: 14, marginTop: 44 }}>
      <PopIn delay={150}><Icon name="local-fire-department" size={120} color={c.honey} /></PopIn>
      <RiseIn delay={900} style={{ flexDirection: 'row', alignItems: 'center' }}>
        <CountUp from={Math.max(0, n - 1)} to={n} delay={700} dur={500} style={{ fontFamily: F.s, fontSize: 32, lineHeight: 40, color: c.ink, letterSpacing: -0.6 }} />
        <Txt w="s" size={32} style={{ lineHeight: 40, letterSpacing: -0.6 }}> day{n === 1 ? '' : 's'} this week</Txt>
      </RiseIn>
      <RiseIn delay={1000} style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
          const done = days[i], isToday = i === today, later = i > today;
          const dot = <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.honey : c.surface, borderWidth: done ? 0 : 1, borderColor: later ? c.hair : c.strong }}>
            {done ? <Icon name="check" size={20} color={c.onHoney} /> : null}</View>;
          return (
            <View key={i} style={{ alignItems: 'center', gap: 8, width: 42 }}>
              <Txt w={isToday ? 's' : 'r'} size={12} dim={!isToday}>{d}</Txt>
              <View style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center' }}>
                {isToday && done ? <PopIn delay={1000}>{dot}</PopIn> : dot}
                {isToday ? <View style={{ position: 'absolute', width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderColor: c.honey }} /> : null}
              </View>
            </View>
          );
        })}
      </RiseIn>
      <RiseIn delay={1000}><Txt dim style={{ textAlign: 'center', marginTop: 4 }}>Holidays and exam days never break your week.</Txt></RiseIn>
    </View>
  );
}

function Before({ st, id, q }) {
  const c = useTheme(), co = st.courses[id], [clear, setClear] = useState(null), [doubt, setDoubt] = useState(''), [sent, setSent] = useState(false), [anon, setAnon] = useState(false), [why, setWhy] = useState(true);
  const tn = COURSES[id].quizTopics[0], l = levelOf(co.s, tn), t = E.topicState(co.s, tn);
  return <>
    <View style={{ marginTop: -36, marginBottom: -24 }} pointerEvents="none"><BeeFlight width={320} height={80} delay={200} /></View>
    <Txt w="s" size={32} style={{ lineHeight: 40 }}>Before you go</Txt>
    <Rise><Card>
      <Txt w="m">Was today's class clear?</Txt>
      <Row>{[['Yes', 'thumb-up-off-alt'], ['No', 'thumb-down-off-alt']].map(([v, ic]) => <Pressable key={v} onPress={() => { HP.select(); setClear(v); }}
        style={{ flex: 1, minHeight: 72, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: clear === v ? c.greenZone : c.sunken, borderWidth: clear === v ? 1.5 : 0, borderColor: c.green }}>
        <Icon name={ic} color={clear === v ? c.greenText : c.ink} /><Txt w="m" size={14} color={clear === v ? c.greenText : c.ink}>{v}</Txt></Pressable>)}</Row>
      <View style={{ height: 1, backgroundColor: c.hair, marginVertical: 4 }} />
      <Txt w="m">Ask a doubt</Txt>
      {sent ? <Rise><Row gap={6}><Icon name="check-circle" size={18} color={c.greenText} /><Txt size={13} color={c.greenText}>Sent{anon ? ' anonymously' : ''}. You'll get an answer in class or by reply.</Txt></Row></Rise> : <>
        <Row style={{ borderWidth: 1, borderColor: c.strong, borderRadius: 999, paddingLeft: 14, paddingRight: 4, minHeight: 48 }}>
          <TextInput value={doubt} onChangeText={setDoubt} placeholder={`What's unclear about ${topicName(id, tn)}?`} placeholderTextColor={c.ink3} style={{ flex: 1, fontFamily: F.r, fontSize: 14, color: c.ink }} />
          <Btn kind="outline" title="Send" disabled={!doubt.trim()} onPress={() => { HP.win(); setSent(true); }} style={{ minHeight: 40, paddingHorizontal: 14 }} />
        </Row>
        <Pressable onPress={() => { HP.select(); setAnon(!anon); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 32 }}>
          <Icon name={anon ? 'check-box' : 'check-box-outline-blank'} size={20} color={anon ? c.green : c.ink3} /><Txt size={13} dim>Ask anonymously</Txt></Pressable>
      </>}
    </Card></Rise>
    <Rise delay={80}><Card>
      <Row style={{ justifyContent: 'space-between' }}><Txt w="s" size={17}>What you studied</Txt><Txt size={12} dim>1 topic</Txt></Row>
      <Txt size={12} dim>Today's class</Txt>
      <Row style={{ justifyContent: 'space-between' }}><Txt w="m" style={{ flex: 1 }}>{topicName(id, tn)}</Txt><LevelChip level={l} /></Row>
      <Bar value={l >= 4 ? 1 : E.barOf(t) * 0.25 + Math.max(0, l - 1) * 0.25} h={6} />
      <Txt size={12} dim>{q.score} of {q.total} right{l >= 3 && t.recheckDue != null ? ` · revise ${dayLabel(t.recheckDue)} to reach Mastered` : ''}</Txt>
      {q.missed?.length ? <View style={{ backgroundColor: c.sunken, borderRadius: 12, padding: 12, gap: 8, marginTop: 4 }}>
        <Pressable onPress={() => setWhy(!why)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt w="s">{q.missed.length} to look at</Txt><Row gap={2}><Txt w="m" size={13} color={c.greenText}>Why</Txt><Icon name={why ? 'expand-less' : 'expand-more'} size={18} color={c.greenText} /></Row></Pressable>
        {why ? q.missed.slice(0, 3).map(m => <View key={m.q} style={{ gap: 2, borderTopWidth: 1, borderColor: c.hair, paddingTop: 8 }}>
          <Txt size={12} dim>Question {m.q} · {m.stem}</Txt>
          {m.mine ? <Row gap={6}><Icon name="close" size={16} color={c.neg} /><Txt size={13} color={c.neg} style={{ flex: 1 }}>{m.mine} · Your answer</Txt></Row> : null}
          <Row gap={6} style={{ alignItems: 'flex-start' }}><Icon name="check" size={16} color={c.greenText} /><Txt size={13} color={c.greenText} style={{ flex: 1 }}>{m.right}{m.mine ? ' · Correct' : ''}</Txt></Row>
        </View>) : null}
      </View> : <Row gap={6}><Icon name="check-circle" size={18} color={c.greenText} /><Txt size={13} color={c.greenText}>Nothing to look at. Every answer right.</Txt></Row>}
    </Card></Rise>
  </>;
}

function BeforeFooter({ id, back }) {
  const { plan } = bank(id), cur = current(id), nx = plan.find(p => p.day > cur.day);
  return <>
    {nx ? <Txt size={12} dim style={{ textAlign: 'center' }}>Next class {dayLabel(nx.day)}, {COURSES[id].time} · {topicName(id, nx.topic)}</Txt> : null}
    <Btn title="Back to schedule" onPress={back} />
  </>;
}
