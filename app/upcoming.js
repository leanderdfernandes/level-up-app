// A session before class: its topic, what it builds on (engine prereqsFor), and the readiness check (engine prereqItems)
// on those earlier skills. Faculty send it in one tap; each student gets questions on what they haven't proven yet.
import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { bank, buildsOn, COURSES, current, dayLabel, E, levelOf, setCourse, topicName, useStore, warmupItems } from '../src/store';
import { H as HP } from '../src/haptics';
import { useTheme } from '../src/theme';
import { Btn, Card, H, Icon, LevelChip, Nav, Pill, Row, Rise, Screen, Txt } from '../src/ui';

const hash = n => ((n * 2654435761) >>> 0) % 1000;

export default function Upcoming() {
  const { st, update } = useStore(), c = useTheme(), { c: id = 'mec', n } = useLocalSearchParams();
  const cfg = COURSES[id], { ix, plan } = bank(id), p = plan.find(x => x.n === +(n ?? current(id).n)), fac = st.role === 'faculty';
  const s = st.courses[id].s, deps = buildsOn(id, s, p.topic), items = warmupItems(id, s, p.topic);
  const open = E.prereqsFor(ix, s, p.topic).open; // skills Riya hasn't proven yet
  const notReady = deps.length ? 8 + (hash(p.n) % 24) : 0, sent = st.courses[id].sent?.[p.n];
  const due = dayLabel(p.day);
  const send = () => { HP.win(); setCourse(update, id, co => ({ ...co, sent: { ...(co.sent || {}), [p.n]: true }, fac: p.n === current(id).n && co.fac.phase === 'daybefore' ? { ...co.fac, phase: 'before' } : co.fac })); };

  const footer = fac
    ? (deps.length ? (sent ? <Rise dy={8}><Row gap={8} style={{ minHeight: 52, justifyContent: 'center' }}><Icon name="check-circle" color={c.greenText} /><Txt w="s" size={16} color={c.greenText}>Sent to {notReady} · due {due}, 8:55 am</Txt></Row></Rise>
      : <><Btn title={`Send readiness check to ${notReady}`} onPress={send} /><Txt size={12} dim style={{ textAlign: 'center' }}>Due {due}, 8:55 am · about 4 min for them</Txt></>) : null)
    : items.length
      ? <><Btn title={`Start readiness check · ${items.length} question${items.length > 1 ? 's' : ''}`} onPress={() => router.push({ pathname: '/quiz', params: { c: id, mode: 'warmup', topic: p.topic } })} /><Txt size={12} dim style={{ textAlign: 'center' }}>About {items.length * 1.5 | 0 || 1} min · before {due}, {cfg.time}</Txt></>
      : deps.length ? <Btn kind="outline" title={`Practise ${topicName(id, deps[0])}`} onPress={() => router.push({ pathname: '/quiz', params: { c: id, mode: 'practice', topic: deps[0] } })} /> : null;

  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={`${cfg.code} · session ${p.n}`} title="Before class" />
      <Screen footer={footer}>
        <Rise><Txt w="s" size={22}>{due} · {cfg.range}</Txt><Txt size={13} dim>{cfg.kind} · {cfg.room} · Unit {p.unit}</Txt></Rise>
        <Rise delay={50}><Card>
          <Txt size={12} dim>Topic</Txt>
          <Txt w="s" size={18}>{topicName(id, p.topic)}</Txt>
          <Txt size={13} dim>{ix.topic[p.topic].kcs.length} skills · one quiz after class</Txt>
        </Card></Rise>

        <Rise delay={100}><H>Builds on</H></Rise>
        {deps.length ? <Rise delay={140}><Card pad={0} style={{ gap: 0 }}>
          {deps.map((t, i) => { const weak = ix.topic[t].kcs.filter(k => open.includes(k));
            return <View key={t} style={{ padding: 14, gap: 4, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}>
              <Row style={{ justifyContent: 'space-between' }}><Txt w="m" size={15} style={{ flex: 1 }}>{topicName(id, t)}</Txt>{fac ? <Txt size={12} color={c.caution}>{Math.max(3, notReady - i * 7)} not ready</Txt> : <LevelChip level={levelOf(s, t)} />}</Row>
              {!fac && weak.length ? <Txt size={12} color={c.caution}>Not proven yet: {weak.map(k => ix.kcs[k].name.toLowerCase()).join(', ')}</Txt> : null}
            </View>; })}
        </Card></Rise> : <Card><Txt dim>Nothing earlier in the course. A fresh start.</Txt></Card>}

        {fac && deps.length ? <Rise delay={180}><Card style={{ backgroundColor: c.greenZone, borderColor: 'transparent' }}>
          <Row gap={8}><Icon name="auto-awesome" size={18} color={c.greenText} /><Txt w="m" color={c.greenText}>{sent ? 'Readiness check is out' : 'A readiness check gets them ready'}</Txt></Row>
          <Txt size={13} color={c.greenText}>{sent ? `Sent just now. Answers come in as they do it; you'll see who's ready by ${due}, 8:55 am.` : `LevelUp picks each student's questions from what they haven't proven yet. You see who's ready by ${due}, 8:55 am.`}</Txt>
        </Card></Rise> : null}
        {!fac && deps.length ? <Rise delay={180}><Row gap={8}><Icon name="auto-awesome" size={16} color={c.greenText} />
          <Txt size={13} dim style={{ flex: 1 }}>{items.length ? `${items.length} question${items.length > 1 ? 's' : ''} on what you haven't proven yet. Your answers count, like any quiz.` : "You've proven everything this builds on. You're ready."}</Txt></Row></Rise> : null}
      </Screen>
    </View>
  );
}
