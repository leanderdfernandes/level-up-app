// The win after a revision lands: the honey star drops in, why it's earned, and it joins the shelf. Joyful, no confetti.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COURSES, revisionState, topicName, useStore } from '../src/store';
import { useTheme } from '../src/theme';
import { play } from '../src/haptics';
import { Btn, Icon, POP, Rise, Screen, Txt } from '../src/ui';

export default function Mastered() {
  const { st } = useStore(), c = useTheme(), { won = '', tried = '' } = useLocalSearchParams();
  const wins = won ? won.split(',').map(x => x.split(':')) : [], tries = tried ? tried.split(',').map(x => x.split(':')) : [];
  const star = useRef(new Animated.Value(0)).current, glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!wins.length) return;
    Animated.sequence([Animated.timing(star, { toValue: 1, duration: 620, delay: 250, easing: POP, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true })]).start();
    return play([[690, 'land'], [810, 'win']]); // the only two-part haptic in the app
  }, []);
  const total = revisionState(Object.fromEntries(Object.entries(st.courses).map(([k, v]) => [k, v.s]))).mastered.length;
  const [id, n] = wins[0] || tries[0] || [];
  return (
    <Screen footer={<Btn title="Back to revision" onPress={() => router.dismissTo('/revision')} />}>
      <View style={{ alignItems: 'center', gap: 10, marginTop: 70 }}>
        {wins.length ? <>
          <View style={{ width: 150, height: 150, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={{ position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: c.honey, opacity: glow.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.35, 0] }), transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.5] }) }] }} />
            <Animated.View style={{ transform: [{ translateY: star.interpolate({ inputRange: [0, 1], outputRange: [-120, 0] }) }, { scale: star.interpolate({ inputRange: [0, 1], outputRange: [1.6, 1] }) }, { rotate: star.interpolate({ inputRange: [0, 1], outputRange: ['-40deg', '0deg'] }) }] }}>
              <Icon name="star" size={120} color={c.honey} />
            </Animated.View>
          </View>
          <Rise delay={800}><Txt w="s" size={24} style={{ textAlign: 'center' }}>{topicName(id, +n)}</Txt></Rise>
          <Rise delay={880}><Txt w="s" size={34} color={c.dark ? c.honey : c.onHoney} style={{ lineHeight: 42 }}>Mastered</Txt></Rise>
          <Rise delay={960}><Txt dim style={{ textAlign: 'center' }}>Right again, a week after Proficient · {COURSES[id].name}</Txt></Rise>
          {wins.length > 1 ? <Rise delay={1040}><Txt w="m">+{wins.length - 1} more: {wins.slice(1).map(([a, b]) => topicName(a, +b)).join(', ')}</Txt></Rise> : null}
          <Rise delay={1150}><Txt dim style={{ marginTop: 24 }}>Mastered this term · {total}</Txt></Rise>
        </> : <>
          <Icon name="replay" size={64} color={c.ink2} />
          <Txt w="s" size={24}>Not yet</Txt>
          <Txt dim style={{ textAlign: 'center' }}>{id ? `${topicName(id, +n)} stays where it is. It comes back for revision in 3 days.` : 'Nothing was due.'}</Txt>
        </>}
      </View>
    </Screen>
  );
}
