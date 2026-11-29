// The next session, before class: same template as session.js (src/sessionPage.js). Readiness check: faculty send in one tap,
// each student gets questions on what they haven't proven yet (engine prereqItems).
import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { bank, buildsOn, COURSES, current, dayLabel, setCourse, topicName, useStore, warmupItems } from '../src/store';
import { H as HP } from '../src/haptics';
import { useTheme } from '../src/theme';
import { Li, push, STORY, topicParams } from '../src/fac';
import { Link, SessionPage, Side } from '../src/sessionPage';
import { Btn, Icon, Row, Rise, Txt } from '../src/ui';

const hash = n => ((n * 2654435761) >>> 0) % 1000;

export default function Upcoming() {
  const { st, update } = useStore(), c = useTheme(), { c: id = 'mec', n } = useLocalSearchParams();
  const cfg = COURSES[id], { ix, plan } = bank(id), p = plan.find(x => x.n === +(n ?? current(id).n)), fac = st.role === 'faculty', co = st.courses[id];
  const deps = buildsOn(id, co.s, p.topic), items = warmupItems(id, co.s, p.topic), mec = id === 'mec';
  const notReady = deps.length ? 8 + (hash(p.n) % 24) : 0, sent = co.sent?.[p.n], due = dayLabel(p.day), t = ix.topic[p.topic];
  const send = () => { HP.win(); setCourse(update, id, x => ({ ...x, sent: { ...(x.sent || {}), [p.n]: true }, fac: p.n === current(id).n && x.fac.phase === 'daybefore' ? { ...x.fac, phase: 'before' } : x.fac })); };
  const k = items.length;

  const footer = fac
    ? (deps.length ? (sent ? <Rise dy={8}><Row gap={8} style={{ minHeight: 52, justifyContent: 'center' }}><Icon name="check-circle" color={c.greenText} /><Txt w="s" size={16} color={c.greenText}>Sent to {notReady} · due {due}, 8:55 am</Txt></Row></Rise>
      : <Btn title={`Send readiness check to ${notReady}`} onPress={send} />) : null)
    : k ? <Btn title={`Start readiness check · ${k} question${k > 1 ? 's' : ''}`} onPress={() => router.push({ pathname: '/quiz', params: { c: id, mode: 'warmup', topic: p.topic } })} /> : null;

  const ready = !deps.length ? null : fac
    ? <Li first title="Readiness check" meta={`Builds on ${deps.map(d => topicName(id, d)).join(', ')} · ${notReady} not ready`} right={sent ? <Side>Sent · due 8:55 am</Side> : <Side green>Send</Side>} onPress={sent ? undefined : send} />
    : <Li first title="Readiness check" meta={k ? `${k} question${k > 1 ? 's' : ''} on what you haven't proven yet` : "You've proven everything this builds on"} right={k ? <Side green>Start</Side> : <Side>Done</Side>}
        onPress={k ? () => router.push({ pathname: '/quiz', params: { c: id, mode: 'warmup', topic: p.topic } }) : undefined} />;

  return <SessionPage
    head={{ code: cfg.code, n: p.n, title: `${due} · ${cfg.range}`, pill: due, tone: 'plain', sub: `${cfg.kind} · ${cfg.room}` }}
    topics={<>
      {co.reteachAdded ? <Li first title="Reteach: when J = Ix + Iy holds" /> : null}
      <Li first={!co.reteachAdded} title={t.name} onPress={() => router.push({ pathname: '/topic', params: topicParams(id, { n: p.topic, name: t.name }) })} />
    </>}
    attendance={<Li first title={STORY.att.none[0]} meta={STORY.att.none[1]} />}
    quizzes={<>
      {ready}
      <Li first={!ready} title="Class quiz" meta={fac ? STORY.quiz.fac.before : STORY.quiz.stu.before} />
      {fac ? <Link title="+ Send a quiz" onPress={() => push('/practice', id)} /> : <Link title="+ Take a practice quiz" onPress={() => push('/quiz', id, { mode: 'practice', topic: p.topic })} />}
    </>}
    info={[['Unit', `${p.unit} · ${t.unitName}`], mec ? ['Faculty', STORY.prof] : null, ['Course outcomes', [t.co].flat().join(' · ')], ['Lesson plan', `Session ${p.n} of ${plan.length}`]].filter(Boolean)}
    footer={footer} />;
}
