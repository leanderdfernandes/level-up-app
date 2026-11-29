// The session tile and its state model (mocks/v10-demo DM-STATES). Attendance is taken at the END of class:
// day before → before → in class → class ending (Take / Mark attendance) → scanning → marked (Confirm topics / quiz soon) → quiz open → done.
import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { COURSES, revisionState, warmupItems } from './store';
import { useTheme } from './theme';
import { Btn, Card, Icon, Press, Row, Rise, Txt } from './ui';

export const go = (path, c) => router.push({ pathname: path, params: { c } });

// What the tile (and the session page footer) offers right now, per role.
export function sessionAction(st, id) {
  const co = st.courses[id], cfg = COURSES[id];
  if (st.role === 'faculty') {
    const p = co.fac.phase;
    return {
      daybefore: { cta: 'Send readiness check', kind: 'outline', side: '30 not ready', go: '/session', sub: (cfg.session.isToday ? 'today' : cfg.session.label.split(' ')[0]) },
      before: { right: ['19 of 30', 'now ready'], sub: 'in 10 min', cta: 'Take attendance', go: '/attend' },
      class: { right: ['In class', `ends ${cfg.session.ends}`], sub: 'now', live: true, cta: 'Take attendance', go: '/attend' },
      ending: { cta: 'Take attendance', go: '/attend', sub: `ends ${cfg.session.ends}`, live: true },
      scanning: { pill: '41 of 60', go: '/attend', sub: 'now', live: true, cta: 'Continue attendance' },
      marked: { cta: 'Confirm topics', go: '/covered', side: '57 of 60 here', sub: 'ended', live: true },
      quiz: { right: ['Quiz 31 of 57', 'answered'], sub: (cfg.session.isToday ? 'today' : cfg.session.label.split(' ')[0]), covered: true },
      done: id === 'mec' ? { right: co.reteachAdded ? ['Reteach added', 'Mon 14 Sep'] : ['Needs you', '25 missed Q4'], sub: (cfg.session.isToday ? 'today' : cfg.session.label.split(' ')[0]), covered: true, dot: !co.reteachAdded, rest: true }
        : { right: ['57 of 60', 'avg 4.9 of 8'], sub: (cfg.session.isToday ? 'today' : cfg.session.label.split(' ')[0]), covered: true, rest: true },
    }[p];
  }
  const p = co.stu.phase;
  const n = p === 'daybefore' ? warmupItems(id, co.s).length : 0;
  return {
    daybefore: { cta: 'Start readiness check', kind: 'outline', side: `${n} question${n === 1 ? '' : 's'}`, go: '/quiz', mode: 'warmup', sub: (cfg.session.isToday ? 'today' : cfg.session.label.split(' ')[0]) },
    before: { sub: 'in 8 min', cta: 'Mark attendance', go: '/attend' },
    class: { right: ['In class', `ends ${cfg.session.ends}`], sub: 'now', live: true, cta: 'Mark attendance', go: '/attend' },
    ending: { cta: 'Mark attendance', go: '/attend', sub: `ends ${cfg.session.ends}`, live: true },
    marked: { marked: 'Marked', side: 'Quiz soon', sub: 'ended' },
    quiz: { cta: 'Start quiz', go: '/quiz', mode: 'class', side: '8 questions', sub: (cfg.session.isToday ? 'today' : cfg.session.label.split(' ')[0]), covered: true },
    done: { right: [`${co.stu.quiz?.score ?? 0} of ${co.stu.quiz?.total ?? 8}`, co.stu.quiz?.ups ? `${co.stu.quiz.ups} level${co.stu.quiz.ups === 1 ? '' : 's'} up` : 'quiz done'], sub: (cfg.session.isToday ? 'today' : cfg.session.label.split(' ')[0]), covered: true, rest: true, go: '/result' },
  }[p];
}
export const runAction = (a, id) => a.go && router.push({ pathname: a.go, params: { c: id, ...(a.mode ? { mode: a.mode } : {}) } });

export function SessionTile({ st, id }) {
  const c = useTheme(), cfg = COURSES[id], a = sessionAction(st, id);
  return (
    <Card onPress={() => go('/session', id)} haptic="select" pad={14}
      style={[a.live && { borderWidth: 1.5, borderColor: c.ink }, a.rest && { backgroundColor: c.sunken, borderColor: 'transparent' }]}>
      <Row gap={14} style={{ alignItems: 'flex-start' }}>
        <View style={{ width: 52 }}>
          <Txt w="s" size={17}>{cfg.session.time}</Txt>
          <Txt size={12} dim>{a.sub}</Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt w="m" size={15} numberOfLines={2}>{cfg.planned[0].name}</Txt>
          <Txt size={12} dim>Session {cfg.session.n} · {a.covered ? 'covered · 1 quiz' : `${cfg.session.kind} · ${cfg.session.room}`}</Txt>
        </View>
        {a.right ? <View style={{ alignItems: 'flex-end' }}>
          <Row gap={4}>{a.dot ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.honey }} /> : null}<Txt w="s" size={14}>{a.right[0]}</Txt></Row>
          <Txt size={12} dim>{a.right[1]}</Txt>
        </View> : null}
        {a.pill ? <Row gap={6} style={{ borderWidth: 1, borderColor: c.strong, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}><View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.ink }} /><Txt w="s" size={13}>{a.pill}</Txt></Row> : null}
        {a.marked ? <View style={{ alignItems: 'flex-end' }}><Row gap={4}><Icon name="check" size={16} color={c.greenText} /><Txt w="m" size={13} color={c.greenText}>{a.marked}</Txt></Row><Txt size={12} dim>{a.side}</Txt></View> : null}
      </Row>
      {a.cta ? (
        <Rise dy={8}>
          <Row gap={10} style={{ marginTop: 6 }}>
            <Btn title={a.cta} kind={a.kind || 'primary'} onPress={() => runAction(a, id)} style={{ flex: 1, minHeight: 46 }} />
            {a.side ? <Txt size={12} dim>{a.side}</Txt> : null}
          </Row>
        </Rise>
      ) : null}
    </Card>
  );
}

export function RevisionRow({ st, bare }) {
  const c = useTheme(), rev = revisionState(Object.fromEntries(Object.entries(st.courses).map(([k, v]) => [k, v.s])));
  const P = bare ? Press : Card, pp = bare ? { style: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 } } : { pad: 14, style: { flexDirection: 'row', alignItems: 'center', gap: 12 } };
  return (
    <P onPress={() => router.push('/revision')} haptic="select" {...pp}>
      <Icon name="star" color={c.honey} />
      <View style={{ flex: 1 }}><Txt w="m">Revision</Txt><Txt size={13} dim>{rev.due.length ? `${rev.due.length} due · about ${rev.due.length * 2} min` : 'Nothing due · next one coming up'}</Txt></View>
      <Icon name="chevron-right" color={c.ink3} />
    </P>
  );
}

