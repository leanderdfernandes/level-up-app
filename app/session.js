// ONE session page for both roles and every phase (R10-SPEC 10d): header, topics, attendance, quizzes, about, one footer action.
// A phase changes only the words, the pill and the footer button.
import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { bank, CLASS_N, COURSES, setCourse, setPhase, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { runAction, sessionAction } from '../src/session';
import { H as HP } from '../src/haptics';
import { Li, push, QUIZ_TOPICS, STORY, topicParams } from '../src/fac';
import { SessionPage, Link, Side } from '../src/sessionPage';
import { Btn, Txt } from '../src/ui';

const AFTER = ['quiz', 'done'], TAKEN = ['marked', 'quiz', 'done'];

export default function Session() {
  const { st, update } = useStore(), c = useTheme(), { c: id = 'mec' } = useLocalSearchParams();
  const cfg = COURSES[id], co = st.courses[id], fac = st.role === 'faculty', role = fac ? 'fac' : 'stu', phase = co[role].phase;
  const a = sessionAction(st, id) || {}, mec = id === 'mec', after = AFTER.includes(phase), taken = TAKEN.includes(phase), q = co.stu.quiz;
  const { ix, plan } = bank(id), s = cfg.session, ready = STORY.ready, sent = !['daybefore'].includes(phase) || !!co.sent?.[s.n];
  const pill = mec ? STORY.pill[phase] : STORY.pill[phase].split(' till')[0];
  const pillTone = phase === 'quiz' ? 'green' : ['class', 'ending', 'scanning'].includes(phase) ? 'solid' : 'plain';

  // 2 · topics
  const topicRow = (name, key, first, press) => <Li key={key} first={first} title={name} onPress={press} />;
  const rows = after && mec
    ? STORY.topics.map((q, i) => topicRow(QUIZ_TOPICS[q].name, QUIZ_TOPICS[q].n, !i, () => router.push({ pathname: '/topic', params: topicParams(id, QUIZ_TOPICS[q]) })))
    : [...(co.recap && mec ? [{ name: 'Recap: Second moment of area', n: 'recap' }] : []), ...cfg.planned].map((p, i) => topicRow(p.name, p.n, !i, p.n === 'recap' ? undefined : () => router.push({ pathname: '/topic', params: topicParams(id, { n: p.n, name: p.name }) })));
  const sendReady = () => { HP.win(); setCourse(update, id, x => ({ ...x, sent: { ...(x.sent || {}), [s.n]: true }, fac: { ...x.fac, phase: 'before' } })); };

  // 3 · attendance (one row)
  const att = !taken ? STORY.att.none : mec ? STORY.att[role] : [fac ? 'Attendance taken' : 'You were marked present', 'Marked at the end of class'];

  // 4 · quizzes
  const fq = STORY.quiz.fac, sq = STORY.quiz.stu, added = !!co.reteachAdded, toSend = ['class', 'ending', 'scanning', 'marked'].includes(phase);
  const classQuiz = fac
    ? <Li title="Class quiz" onPress={after ? () => push('/fquiz', id) : toSend ? () => push('/covered', id) : undefined}
        meta={phase === 'quiz' ? (mec ? fq.open : `${CLASS_N} questions · open now`) : phase === 'done' ? (mec ? fq.done : `${CLASS_N} questions`) : toSend ? fq.send : fq.before}
        right={phase === 'done' && mec ? <Txt w="s">{fq.pct}</Txt> : toSend ? <Side green>Send</Side> : null}
        note={phase === 'done' && mec ? <Txt size={12} color={added ? c.ink2 : c.caution}>{added ? fq.added : <>{fq.miss}<Txt w="m" size={12} color={c.greenText} onPress={() => push('/gap', id)}>{fq.plan}</Txt></>}</Txt> : null} />
    : <Li title="Class quiz" onPress={phase === 'quiz' ? () => runAction(a, id) : phase === 'done' ? () => push('/result', id) : undefined}
        meta={after ? (mec ? sq.open : `${CLASS_N} questions`) : sq.before}
        right={phase === 'done' ? <Txt w="s">{q ? `${q.score} of ${q.total}` : 'Done'}</Txt> : phase === 'quiz' ? <Txt w="m" color={c.greenText}>Start</Txt> : null} />;
  const pr = fac ? STORY.practice.fac : STORY.practice.stu;
  const link = (title, onPress) => <Link title={title} onPress={onPress} />;

  // 5 · about
  const info = [
    ['Unit', `${s.unit} · ${ix.topic[s.topic].unitName}`],
    mec ? ['Faculty', STORY.prof] : null,
    ['Course outcomes', [ix.topic[s.topic].co].flat().join(' · ')],
    ['Lesson plan', mec ? STORY.plan : `Session ${s.n} of ${plan.length}`],
    after && mec ? ['Class summary', `${STORY.points} study points`] : null,
  ].filter(Boolean);

  // 6 · the one thing due now
  let footer = null;
  if (a.cta && (fac || phase !== 'done')) footer = <Btn title={phase === 'daybefore' ? (fac ? `${a.cta} to 30` : `${a.cta} · ${a.side}`) : a.cta} onPress={() => (fac && phase === 'daybefore' ? sendReady() : fac && phase === 'class' ? (setPhase(update, id, 'fac', 'ending'), push('/attend', id)) : runAction(a, id))} />;
  if (fac && ['class', 'ending', 'scanning'].includes(phase)) footer = <>{footer}<Btn kind="quiet" title={co.fac.rec ? 'Stop recording · only study points are kept' : 'Record class'}
    onPress={() => setCourse(update, id, x => ({ ...x, fac: { ...x.fac, rec: !x.fac.rec } }))} /></>;

  return <SessionPage
    head={{ code: cfg.code, n: s.n, title: `${s.label} · ${s.range}`, pill, tone: pillTone, sub: `${s.kind} · ${s.room}` }}
    topicsTitle={after ? 'Covered' : 'Planned'} topics={rows} info={info} footer={footer}
    attendance={<Li first title={att[0]} meta={att[1]} onPress={fac && taken && mec ? () => push('/attendance', id) : undefined} />}
    quizzes={<>
      {mec ? (fac
        ? <Li first title="Readiness check" meta={ready.fac[sent ? 'sent' : 'unsent'][0]} right={sent ? <Side>{co.sent?.[s.n] ? 'Sent · due 8:55 am' : ready.fac.sent[1]}</Side> : <Side green>Send</Side>} onPress={sent ? () => push('/ready', id) : sendReady} />
        : <Li first title="Readiness check" meta={ready.stu} right={phase === 'daybefore' ? <Side green>Start</Side> : <Side>Done</Side>} onPress={phase === 'daybefore' ? () => push('/upcoming', id) : undefined} />) : null}
      {React.cloneElement(classQuiz, { first: !mec })}
      {after && (!fac || co.practiceSent) ? <Li title={pr[0]} meta={pr[1]} right={fac ? <Side>18 of 26</Side> : <Side green>Start</Side>} onPress={fac ? undefined : () => push('/quiz', id, { mode: 'practice', topic: s.topic })} /> : null}
      {after ? (fac ? link('+ Send a quiz', () => push('/practice', id)) : link('+ Take a practice quiz', () => push('/quiz', id, { mode: 'practice', topic: s.topic }))) : null}
    </>} />;
}
