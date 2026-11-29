// F-ATT-LIST: the after-class attendance list. Tap a pill to fix a mistake.
import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { COURSES } from '../src/store';
import { useTheme } from '../src/theme';
import { ROLL } from '../src/ble';
import { Engine, STORY } from '../src/fac';
import { H, Nav, Pill, Row, Screen, Txt } from '../src/ui';

const pad2 = r => String(r).padStart(2, '0');

export default function Attendance() {
  const c = useTheme(), { c: id = 'mec' } = useLocalSearchParams(), cfg = COURSES[id];
  const [off, setOff] = useState(STORY.absent);
  const rolls = ROLL.map((_, i) => i + 1), absent = rolls.filter(r => off.includes(r)), present = rolls.filter(r => !off.includes(r));
  const flip = r => setOff(o => (o.includes(r) ? o.filter(x => x !== r) : [...o, r]));
  const row = (r, i, on) => <Row key={r} style={{ justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair }}>
    <Txt size={14}>{pad2(r)} · {ROLL[r - 1]}</Txt><Pill text={on ? 'Present' : 'Absent'} tone={on ? 'green' : 'plain'} onPress={() => flip(r)} /></Row>;
  const box = { backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.hair };
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={cfg.code} title={`Attendance · ${cfg.session.label}`} />
      <Screen>
        <Txt w="s" size={22}>{present.length} of 60 present</Txt>
        <H>Absent · {absent.length}</H>
        <View style={box}>{absent.map((r, i) => row(r, i, false))}</View>
        <H>Present · {present.length}</H>
        <View style={box}>{present.slice(0, 8).map((r, i) => row(r, i, true))}
          {present.length > 8 ? <Txt size={13} dim style={{ padding: 14, borderTopWidth: 1, borderColor: c.hair }}>{present.length - 8} more</Txt> : null}</View>
        <Engine>You can change this until Sat 9 am.</Engine>
      </Screen>
    </View>
  );
}
