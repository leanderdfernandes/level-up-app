import React from 'react';
import { Image, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { Card, Icon, Txt } from '../src/ui';

// First open: pick a role (remembered). Me → switch flips it.
export default function Index() {
  const { st, update } = useStore(), c = useTheme(), ins = useSafeAreaInsets();
  if (st.role) return <Redirect href="/courses" />;
  const pick = role => update(x => ({ ...x, role }));
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas, padding: 24, paddingTop: ins.top + 64, gap: 16 }}>
      <Image source={require('../assets/hive-logo.png')} resizeMode="contain" style={{ width: 220, height: 116, marginLeft: -24 }} accessibilityLabel="Hive" />
      <Txt w="s" size={28}>Welcome</Txt>
      <Txt dim>Who's using this phone?</Txt>
      {[['faculty', 'I\'m faculty', 'Prof. Nolan D\'Mello · MEC-100', 'school'], ['student', 'I\'m a student', 'Riya D\'Souza · Roll 23', 'person']].map(([r, t, s, i]) => (
        <Card key={r} onPress={() => pick(r)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.greenZone, alignItems: 'center', justifyContent: 'center' }}><Icon name={i} color={c.greenText} /></View>
          <View style={{ flex: 1 }}><Txt w="s" size={17}>{t}</Txt><Txt size={13} dim>{s}</Txt></View>
          <Icon name="chevron-right" color={c.ink3} />
        </Card>
      ))}
    </View>
  );
}
