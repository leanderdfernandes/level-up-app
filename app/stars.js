// S-STARS: every mastered topic with the day it got its star, newest first. Hollow star = a quick refresh is due.
import React from 'react';
import { Pressable, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { dayLabel, topicName, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { collection, Honey, open } from '../src/tiles';
import { Card, Icon, Nav, Screen, Txt } from '../src/ui';

export default function Stars() {
  const { st } = useStore(), c = useTheme(), { c: id = 'mec' } = useLocalSearchParams(), k = collection(id, st.courses[id].s);
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small={id === 'mec' ? 'Engineering Mechanics' : 'Python'} title="Your stars" />
      <Screen>
        <View><Txt w="s" size={22}>{k.mastered} topic{k.mastered === 1 ? '' : 's'} mastered</Txt><Txt size={13} dim>of {k.total} in the course</Txt></View>
        <Card pad={0} style={{ gap: 0 }}>{[...k.stars].reverse().map((x, i) => { const p = k.plan.find(q => q.topic === x.n), due = k.due.includes(x.n);
          return <Pressable key={x.n} onPress={() => open(id, p, p.topic === k.cur.topic)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: c.hair, backgroundColor: pressed ? c.sunken : 'transparent' })}>
            <Honey size={24} outline={due} />
            <View style={{ flex: 1 }}><Txt w="m" size={15}>{topicName(id, x.n)}</Txt><Txt size={12} dim>{due ? 'Mastered · a quick refresh is due' : `Mastered ${dayLabel(x.day)}`}</Txt></View>
            <Icon name="chevron-right" size={20} color={c.ink3} />
          </Pressable>; })}</Card>
      </Screen>
    </View>
  );
}
