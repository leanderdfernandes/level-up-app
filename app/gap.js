// Reteach or revise (F-GAP): one idea the class missed, then when to reteach. Add sets store flag reteachAdded; Revise → /revise.
import React, { useState } from 'react';
import { Linking, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { bank, current, setCourse, useStore } from '../src/store';
import { H as HP } from '../src/haptics';
import { useTheme } from '../src/theme';
import { Engine, Li, List } from '../src/fac';
import { Btn, H, Icon, Nav, Screen, Seg, Txt } from '../src/ui';

export default function Gap() {
  const { update } = useStore(), c = useTheme(), { c: id = 'mec' } = useLocalSearchParams();
  const [when, setWhen] = useState(0);
  const add = () => { HP.win(); setCourse(update, id, co => ({ ...co, reteachAdded: when ? 'new' : 'next' })); router.push({ pathname: '/upcoming', params: { c: id, n: bank(id).plan.find(x => x.n === current(id).n + 1)?.n } }); };
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <Nav small="Perpendicular axis theorem" title="Reteach or revise" />
      <Screen footer={<><Btn title="Add reteach to Mon 14 Sep" onPress={add} /><Txt size={12} dim style={{ textAlign: 'center' }}>You'll see the result on this session a week from now</Txt></>}>
        <Seg tabs={['Reteach', 'Revise']} value="Reteach" onChange={v => v === 'Revise' && router.push({ pathname: '/revise', params: { c: id, from: 'gap' } })} />
        <Txt w="s" size={20} style={{ lineHeight: 28 }}>When J = Ix + Iy holds</Txt>
        <Txt size={13} dim>CO6 Q4 · 25 of 41 missed it</Txt>
        <Txt size={14}>They follow the formula without the idea. Next they'll use it on solids, where it fails.</Txt>
        <H>How to teach it</H>
        <List>
          <Li first title="Suggested method" meta="Put a flat plate and a solid shaft side by side. Ask which one J = Ix + Iy fits. Then show r² = x² + y² only when every bit of area has z = 0." />
          <Li title="Moment of inertia: perpendicular and parallel axis theorems" meta="Video · IIT Kanpur SATHEE · Lecture 6, M V Satyanarayana" noChev onPress={() => Linking.openURL('https://sathee.iitk.ac.in/sathee-jee/jee/physics_11/moment-of-inertia-and-theorems-of-perpendicular-and-parallel-axes-lecture-6-by-m-v-satyanarayana')} right={<Icon name="play-circle-outline" color={c.greenText} />} />
          <Li title="Polar moment of inertia: J = Ix + Iy for a flat area" meta="Notes · Engineering Statics, section 10.5 (open textbook)" noChev onPress={() => Linking.openURL('https://engineeringstatics.org/polar-moment.html')} right={<Icon name="open-in-new" color={c.greenText} />} />
          <Li title="Check at the end" meta="Ask: does J = Ix + Iy work for a cylinder? (No: its area isn't in one plane.)" />
        </List>
        <Engine>Suggested from your resources and what the 25 got wrong. Change anything.</Engine>
        <H>When</H>
        <List>
          {[['Next class · Mon 14 Sep, 9 am', 'Before Composite sections'], ['A new session', 'Pick a day and time']].map(([t, m], i) => <Li key={t} first={!i} title={t} meta={m} noChev onPress={() => { HP.select(); setWhen(i); }} right={<Icon name={when === i ? 'radio-button-checked' : 'radio-button-unchecked'} color={when === i ? c.greenText : c.ink3} />} />)}
          <Li title="For the 25" meta="Meera Shet, Om Patil, Sana Shaikh and 22 more" />
        </List>
        <Engine>After Monday, revision on it goes to these 25 on its own: Wed 16 and Fri 18 Sep.</Engine>
      </Screen>
    </View>
  );
}
