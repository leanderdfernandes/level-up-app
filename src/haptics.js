// One haptic vocabulary for the whole app; screens never call expo-haptics directly.
// Spec (research, 2026-11-28): Android uses View.performHapticFeedback constants only (crisp, follows the system
// Touch feedback setting); expo's impact/notification/selection on Android are buzzy Vibrator waveforms, so iOS only.
// Constants throw below their API level, hence the chains. Calls within 50 ms are dropped. Max one strong event per moment.
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const OS = Platform.OS, API = OS === 'android' ? Number(Platform.Version) : 0;
const AH = Haptics.AndroidHaptics || {};
let enabled = true, last = 0;
export const setHapticsEnabled = v => { enabled = v; };

const andr = chain => { // chain: [[minApi, constant], ...] first that fits; null = silent
  const hit = chain.find(([min]) => API >= min);
  if (hit && AH[hit[1]] != null) return Haptics.performAndroidHapticsAsync(AH[hit[1]]);
};
const I = Haptics.ImpactFeedbackStyle, N = Haptics.NotificationFeedbackType;
const MAP = {
  select:  { ios: () => Haptics.selectionAsync(), and: [[34, 'Segment_Tick'], [0, 'Clock_Tick']] },          // option, chip, segment, node
  snap:    { ios: () => Haptics.impactAsync(I.Light), and: [[34, 'Segment_Tick'], [0, 'Clock_Tick']] },       // tile lands in a blank
  right:   { ios: () => Haptics.notificationAsync(N.Success), and: [[30, 'Confirm'], [0, 'Virtual_Key']] },
  wrong:   { ios: () => Haptics.notificationAsync(N.Warning), and: [[30, 'Reject'], [0, 'Long_Press']] },
  nearly:  { ios: () => Haptics.impactAsync(I.Medium), and: [[0, 'Context_Click']] },
  win:     { ios: () => Haptics.notificationAsync(N.Success), and: [[30, 'Confirm'], [0, 'Virtual_Key']] },    // ring closes, tick squash
  rise1:   { ios: () => Haptics.impactAsync(I.Light), and: [[34, 'Segment_Tick'], [0, 'Clock_Tick']] },       // level-up chip pops, rising
  rise2:   { ios: () => Haptics.impactAsync(I.Medium), and: [[34, 'Segment_Tick'], [0, 'Clock_Tick']] },
  rise3:   { ios: () => Haptics.impactAsync(I.Rigid), and: [[34, 'Segment_Tick'], [0, 'Clock_Tick']] },
  land:    { ios: () => Haptics.impactAsync(I.Heavy), and: [[0, 'Long_Press']] },                            // Mastered star lands
  soft:    { ios: () => Haptics.impactAsync(I.Soft), and: [[0, 'Clock_Tick']] },                              // first wave lands
  cell:    { ios: () => Haptics.selectionAsync(), and: [[34, 'Segment_Frequent_Tick']] },                     // scan cell (silent < API 34)
  toggleOn:  { ios: () => Haptics.selectionAsync(), and: [[34, 'Toggle_On'], [0, 'Clock_Tick']] },
  toggleOff: { ios: () => Haptics.selectionAsync(), and: [[34, 'Toggle_Off'], [0, 'Clock_Tick']] },
  locked:  { ios: () => Haptics.impactAsync(I.Rigid), and: [[30, 'Reject'], [0, 'Long_Press']] },
  destroy: { ios: () => Haptics.impactAsync(I.Rigid), and: [[0, 'Long_Press']] },
};

export function haptic(name, { gap = 50 } = {}) {
  if (!enabled || OS === 'web') return;
  const now = Date.now(); if (now - last < gap) return; last = now;
  try { const m = MAP[name]; const p = OS === 'ios' ? m.ios() : andr(m.and); p?.catch?.(() => {}); } catch { /* unsupported on this device: stay silent */ }
}
export const H = Object.fromEntries(Object.keys(MAP).map(k => [k, () => haptic(k)]));

// Timed pattern, started on the same frame as the animation it belongs to: [[ms, name], ...]. Returns cancel().
export function play(pattern) {
  const ids = pattern.map(([ms, k]) => setTimeout(() => haptic(k), ms));
  return () => ids.forEach(clearTimeout);
}
