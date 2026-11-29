// Readiness check · result (F-READY): who took it, who's ready on what the session builds on. Story data.
import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { setCourse, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { Engine, Li, List } from '../src/fac';
import { Btn, H, Nav, Rise, Screen, Txt } from '../src/ui';

export default function Ready() {
  const c = useTheme(), { update } = useStore(), { c: id = 'mec' } = useLocalSearchParams();
  const back = () => router.canGoBack() ? router.back() : router.replace({ pathname: '/session', params: { c: id } });
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small="Fri 11 Sep session" title="Readiness check" />
      <Screen footer={<Btn kind="outline" title="Add a recap to today's class" onPress={() => { setCourse(update, id, x => ({ ...x, recap: true })); back(); }} />}>
        <Rise><Txt w="s" size={22}>27 of 30 took it</Txt><Txt size={13} dim>Sent Thu 10 Sep · to the 30 not ready on Second moment of area</Txt></Rise>
        <H>Ready now</H>
        <List>
          <Li first title="Second moment of area" meta="19 ready · 11 not yet" v={[0, 19, 6, 2, 3]} />
          <Li title="Centroid of plane areas" meta="51 of 60 ready" />
        </List>
        <H>Still not ready · 11</H>
        <List><Li first title="Meera Shet, Om Patil, Sana Shaikh and 8 more" meta="Mix up which axis is which" caution /></List>
        <Engine>LevelUp keeps giving the 11 practice. Today's quiz counts for them too.</Engine>
      </Screen>
    </View>
  );
}
