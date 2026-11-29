// App state: role, per-course engine state + per-role class phase, persisted on the phone.
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COURSES, seed, snapshot } from './model';

export * from './model';

// The session tile's state model (mocks/v10-demo DM-STATES). Attendance is taken at the END of class.
export const PHASES = ['daybefore', 'before', 'class', 'ending', 'scanning', 'marked', 'quiz', 'done'];
export const PHASE_LABEL = { daybefore: 'Day before', before: 'Before class', class: 'In class', ending: 'Class ending', scanning: 'Scanning', marked: 'Marked', quiz: 'Quiz open', done: 'Done' };

const KEY = 'levelup-demo-v3';
export const STORE_KEY = KEY;
const freshCourse = id => { const s = seed(id); return { s, start: snapshot(id, s), fac: { phase: COURSES[id].start.fac }, stu: { phase: COURSES[id].start.stu } }; };
const fresh = role => ({ v: 3, role: role ?? null, courses: Object.fromEntries(Object.keys(COURSES).map(id => [id, freshCourse(id)])), newCourse: null });

const Ctx = createContext(null);
export function StoreProvider({ children }) {
  const [st, setSt] = useState(null);
  const ref = useRef(null);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then(v => v && JSON.parse(v)).catch(() => null)
      .then(x => { ref.current = x?.v === 3 ? x : fresh(); setSt(ref.current); });
  }, []);
  const update = fn => {
    const next = fn(ref.current); ref.current = next; setSt(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };
  const reset = () => update(x => ({ ...fresh(x.role), appearance: x.appearance }));
  return <Ctx.Provider value={{ st, update, reset, get: () => ref.current }}>{children}</Ctx.Provider>;
}
export const useStore = () => useContext(Ctx);

// helpers for one course + the current role
export const roleKey = st => (st.role === 'faculty' ? 'fac' : 'stu');
export const setCourse = (update, id, fn) => update(x => ({ ...x, courses: { ...x.courses, [id]: fn(x.courses[id]) } }));
export const setPhase = (update, id, role, phase, extra = {}) => setCourse(update, id, c => ({ ...c, [role]: { ...c[role], phase, ...extra } }));
export const setEngine = (update, id, fn) => setCourse(update, id, c => ({ ...c, s: fn(c.s) }));
