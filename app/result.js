// After the level-up moment, three beats as designed (DM-HS-06b/c/d): Score → Week (streak) → Before you go.
// Flow: Finish quiz → Level-up (bee + levels) → Score → Week → Before you go → Back to course.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { bank, COURSES, current, dayLabel, E, levelOf, topicName, useStore, weekActivity } from '../src/store';
import { useTheme, F, LEVEL_NAMES } from '../src/theme';
import { H as HP, play } from '../src/haptics';
import { Bar, BeeFlight, Btn, Card, EASE, Icon, LevelChip, POP, Ring, Row, Rise, Screen, Txt } from '../src/ui';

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

function Score({ q, id }) {
  const word = q.score === q.total ? 'Spot on' : q.score / q.total >= 0.75 ? 'Strong quiz' : q.score / q.total >= 0.5 ? 'Good start' : 'Every answer counts';
  return (
    <View style={{ alignItems: 'center', gap: 10, marginTop: 60 }}>
      <Ring value={q.score / q.total} count={q.score} suffix={`/ ${q.total}`} sub="right" size={200} delay={200} duration={1000} onClose={() => HP.snap()} />
      <Rise delay={1100}><Txt w="s" size={30} style={{ lineHeight: 38, marginTop: 16 }}>{word}</Txt></Rise>
      <Rise delay={1200}><Txt dim>On {topicName(id, COURSES[id].quizTopics[0])}</Txt></Rise>
    </View>
  );
}

// The streak: real active days this week across courses. Each day pops in; today lands last with a ring.
function Week({ st }) {
  const c = useTheme(), days = weekActivity(Object.fromEntries(Object.entries(st.courses).map(([k, v]) => [k, v.s])));
  const today = 4, n = days.filter(Boolean).length; // Fri 11 Sep
  const flame = useRef(new Animated.Value(0)).current, pops = useRef(days.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    Animated.timing(flame, { toValue: 1, duration: 600, delay: 100, easing: POP, useNativeDriver: true }).start();
    Animated.stagger(140, pops.map(p => Animated.timing(p, { toValue: 1, duration: 380, easing: POP, useNativeDriver: true }))).start();
    const hits = days.map((d, i) => (d ? [i * 140 + 230, i === today ? 'win' : 'snap'] : null)).filter(Boolean); // on each day's pop peak; today lands with the success
    return play(hits);
  }, []);
  return (
    <View style={{ alignItems: 'center', gap: 14, marginTop: 50 }}>
      <Animated.View renderToHardwareTextureAndroid style={{ transform: [{ scale: flame }], opacity: flame }}><Icon name="local-fire-department" size={110} color={c.honey} /></Animated.View>
      <Rise delay={300}><Txt w="s" size={32} style={{ lineHeight: 40 }}>{n} day{n === 1 ? '' : 's'} this week</Txt></Rise>
      <Row gap={8} style={{ marginTop: 4 }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <View key={i} style={{ alignItems: 'center', gap: 6 }}>
            <Txt w={i === today ? 's' : 'r'} size={12} dim={i !== today}>{d}</Txt>
            <View style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ position: 'absolute', width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: c.hair, backgroundColor: c.surface }} />
              {days[i] ? <Animated.View renderToHardwareTextureAndroid style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.honey, alignItems: 'center', justifyContent: 'center', opacity: pops[i], transform: [{ scale: pops[i].interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }] }}>
                <Icon name="check" size={18} color={c.onHoney} /></Animated.View> : null}
              {i === today ? <View style={{ position: 'absolute', width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderColor: c.honey }} /> : null}
            </View>
          </View>
        ))}
      </Row>
      <Rise delay={1400}><Txt dim style={{ textAlign: 'center', marginTop: 6 }}>{n >= 4 ? 'Your best week yet. ' : ''}Holidays and exam days never break your week.</Txt></Rise>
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
