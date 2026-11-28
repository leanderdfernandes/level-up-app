// One page per class that changes with the moment: before, in class, ending (attendance), after.
import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { buildsOn, COURSES, levelOf, setPhase, topicName, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { runAction, sessionAction } from '../src/session';
import { Btn, Card, H, Icon, LevelChip, Nav, Pill, Press, Row, Rise, Screen, Txt } from '../src/ui';

export default function Session() {
  const { st, update } = useStore(), c = useTheme(), { c: id = 'mec' } = useLocalSearchParams();
  const cfg = COURSES[id], co = st.courses[id], fac = st.role === 'faculty', role = fac ? 'fac' : 'stu', phase = co[role].phase;
  const a = sessionAction(st, id);
  const details = <Txt w="m" color={c.greenText} onPress={() => router.push({ pathname: '/details', params: { c: id } })} style={{ paddingHorizontal: 12 }}>Details</Txt>;
  const after = ['quiz', 'done'].includes(phase);
  const inClass = ['class', 'ending', 'scanning', 'marked'].includes(phase);
  const sub = after ? `Ended ${cfg.session.ends} · ${fac ? '57 of 60 present' : 'you were marked 9:57'}` : inClass ? `In class now · ends ${cfg.session.ends}` : `${cfg.session.kind} · ${cfg.session.room}${fac ? ` · ${cfg.students} students` : ''}`;

  let footer = null;
  if (a.cta) footer = <>
    <Btn title={a.cta} kind="primary" onPress={() => runAction(a, id)} />
    {fac && (phase === 'ending') ? <Txt size={12} dim style={{ textAlign: 'center' }}>Then confirm topics · the quiz goes out after you confirm</Txt> : null}
  </>;
  if (fac && phase === 'daybefore') footer = <Btn title="Start class" icon="play-arrow" haptic="select" onPress={() => setPhase(update, id, 'fac', 'class')} />;
  if (fac && phase === 'before') footer = <><Btn title="Take attendance" onPress={() => runAction(a, id)} /><Btn kind="quiet" title="Start class" onPress={() => setPhase(update, id, 'fac', 'class')} /></>;
  if (fac && phase === 'class') footer = <><Btn title="Take attendance" onPress={() => { setPhase(update, id, 'fac', 'ending'); router.push({ pathname: '/attend', params: { c: id } }); }} /><Txt size={12} dim style={{ textAlign: 'center' }}>Then confirm topics · the quiz goes out after you confirm</Txt></>;

  const topics = (
    <Card pad={0} style={{ gap: 0 }}>
      {cfg.planned.map((p, i) => <TopicRow key={p.name} name={p.name} sub={after ? 'Covered · quiz on this topic' : `Unit ${cfg.session.unit} · session ${cfg.session.n}`} last={i === cfg.planned.length - 1} />)}
    </Card>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={cfg.code} title="Session" right={details} />
      <Screen footer={footer}>
        <Rise><Txt w="s" size={22}>{cfg.session.label} · {cfg.session.range}</Txt><Txt size={13} dim>{sub}</Txt></Rise>

        {fac && after ? <FacAfter id={id} phase={phase} /> : null}
        {!fac && after ? <StuAfter id={id} st={st} /> : null}

        {!after ? <Rise delay={60}><H>{inClass ? 'Plan' : "Today's topic"}</H><View style={{ marginTop: 8 }}>{topics}</View></Rise> : null}

        {fac && inClass ? <Rise delay={120}><Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <Press haptic="toggleOn" onPress={() => update(x => ({ ...x, courses: { ...x.courses, [id]: { ...x.courses[id], fac: { ...x.courses[id].fac, rec: !x.courses[id].fac.rec } } } }))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: c.strong, borderRadius: 999, paddingHorizontal: 16, minHeight: 44 }}>
              <Icon name={co.fac.rec ? 'stop' : 'mic-none'} size={20} color={co.fac.rec ? c.neg : c.ink} /><Txt w="m">{co.fac.rec ? 'Stop recording' : 'Record class'}</Txt>
            </Press>
            {co.fac.rec ? <Row gap={6}><View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.neg }} /><Txt size={13} dim>Recording · 24 min</Txt></Row> : null}
          </Row>
          <Txt size={13} dim>Only study points are kept. Nothing said is stored.</Txt>
        </Card></Rise> : null}

        {!after && !inClass ? <Rise delay={120}><H>Builds on</H>
          {fac ? <Card style={{ marginTop: 8 }}>
            {id === 'mec' ? <>
              <Txt w="m">Second moment of area</Txt><Txt size={13} color={c.caution}>{phase === 'before' ? '19 of 30 now ready after the readiness check' : '30 of 60 not ready · mix up which axis is which'}</Txt>
              <Txt w="m" style={{ marginTop: 6 }}>Centroid of plane areas</Txt><Txt size={13} color={c.caution}>9 of 60 not ready · needed for composite sections</Txt>
            </> : <><Txt w="m">Lists and tuples</Txt><Txt size={13} color={c.caution}>9 of 54 not ready</Txt></>}
            {phase === 'daybefore' ? <Btn kind="outline" title="Send readiness check" onPress={() => router.push({ pathname: '/upcoming', params: { c: id } })} style={{ marginTop: 6 }} /> : null}
          </Card> : <Card style={{ marginTop: 8 }}>
            {buildsOn(id, co.s).map(n => <Row key={n} style={{ justifyContent: 'space-between' }}><Txt size={14} style={{ flex: 1 }}>{topicName(id, n)}</Txt><LevelChip level={levelOf(co.s, n)} /></Row>)}
            {buildsOn(id, co.s).length ? null : <Txt size={13} dim>Nothing earlier · a fresh start</Txt>}
          </Card>}
        </Rise> : null}
      </Screen>
    </View>
  );
}

function TopicRow({ name, sub, last }) {
  const c = useTheme();
  return <View style={{ paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: last ? 0 : 1, borderColor: c.hair }}><Txt w="m" size={15}>{name}</Txt><Txt size={12} dim>{sub}</Txt></View>;
}

function FacAfter({ id, phase }) {
  const c = useTheme(), mec = id === 'mec', done = phase === 'done';
  return <>
    {done && mec ? <Rise delay={60}><H>Needs you</H><Card style={{ marginTop: 8, borderColor: c.caution }}>
      <Txt>Most can use J = Ix + Iy but don't know when it holds. <Txt w="m">25 of 41 missed Q4.</Txt></Txt>
      <Txt size={13} dim>Clear it up on Monday?</Txt>
      <Btn kind="outline" title="Add a reteach to Mon class" onPress={() => {}} />
    </Card></Rise> : null}
    <Rise delay={110}><H>How they did</H>
      <Card onPress={() => router.push({ pathname: '/fquiz', params: { c: id } })} haptic="select" style={{ marginTop: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}><Txt w="m">Quiz</Txt><Icon name="chevron-right" color={c.ink3} /></Row>
        <Txt size={13} dim>{done ? '41 of 57 answered · avg 4.9 of 8 · open till Sat 9 am' : '31 of 57 answered so far · open till Sat 9 am'}</Txt>
      </Card></Rise>
    {mec ? <Rise delay={160}><Card>
      <Txt w="m">{COURSES[id].planned[0].name}</Txt><Txt size={13} color={c.caution}>26 not yet Proficient · slips on the calculation</Txt>
    </Card></Rise> : null}
    <Rise delay={210}><H>From students</H><Card style={{ marginTop: 8 }}>
      <Txt w="m">80% clear · 20% not clear</Txt><Txt size={13} dim>41 of 57 voted · most unclear: Radius of gyration</Txt>
      <Txt size={14}>"Does J = Ix + Iy work for a cylinder?" <Txt size={12} dim>· 3 asked</Txt></Txt>
      <Txt size={14}>"Is k the same about every axis?" <Txt size={12} dim>· 2 asked</Txt></Txt>
    </Card></Rise>
  </>;
}

function StuAfter({ id, st }) {
  const c = useTheme(), q = st.courses[id].stu.quiz;
  return <>
    <Rise delay={60}><Card>
      {q ? <><Txt w="m">Quiz · {q.score} of {q.total}</Txt><Txt size={13} dim>{q.ups ? `${q.ups} level${q.ups > 1 ? 's' : ''} up` : 'Your levels hold'} · revision dates set</Txt><Btn kind="outline" title="See your result" onPress={() => router.push({ pathname: '/result', params: { c: id } })} /></>
        : <><Txt w="m">Quiz · 8 questions</Txt><Txt size={13} dim>Open till Sat 9 am · about 9 minutes</Txt></>}
    </Card></Rise>
    <Rise delay={110}><H>What the class covered</H><Card pad={0} style={{ gap: 0, marginTop: 8 }}>
      {COURSES[id].planned.map((p, i) => <TopicRow key={p.name} name={p.name} sub="Covered" last={i === COURSES[id].planned.length - 1} />)}
    </Card></Rise>
  </>;
}
