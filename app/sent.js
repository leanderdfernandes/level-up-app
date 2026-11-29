// End of the faculty class flow: the quiz is out. One clear way home; results fill in on their own.
import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { COURSES } from '../src/store';
import { useTheme } from '../src/theme';
import { H as HP } from '../src/haptics';
import { Btn, Card, EASE, Icon, POP, Row, Rise, Screen, Txt } from '../src/ui';

const APath = Animated.createAnimatedComponent(Path);

export default function Sent() {
  const c = useTheme(), { c: id = 'mec' } = useLocalSearchParams(), cfg = COURSES[id];
  const s = useRef(new Animated.Value(0)).current, d = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([Animated.timing(s, { toValue: 1, duration: 500, easing: POP, useNativeDriver: false }), Animated.timing(d, { toValue: 1, duration: 420, delay: 250, easing: EASE, useNativeDriver: false })]).start();
    const t = setTimeout(() => HP.win(), 620); return () => clearTimeout(t);
  }, []);
  // back from here lands on the course, not the course list
  const to = path => { router.dismissTo({ pathname: '/course', params: { c: id } }); router.push({ pathname: path, params: { c: id } }); };
  const home = () => to('/session');
  return (
    <Screen footer={<>
      <Btn title="Back to the session" onPress={home} />
      <Btn kind="quiet" title="See live results" onPress={() => to('/fquiz')} />
    </>}>
      <View style={{ alignItems: 'center', gap: 10, marginTop: 64 }}>
        <Animated.View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: c.green, alignItems: 'center', justifyContent: 'center', transform: [{ scale: s }] }}>
          <Svg width={44} height={44} viewBox="0 0 30 30"><APath d="M5 15 L12 23 L26 6" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="34 34" strokeDashoffset={d.interpolate({ inputRange: [0, 1], outputRange: [34, 0] })} /></Svg>
        </Animated.View>
        <Rise delay={400}><Txt w="s" size={28}>Quiz sent</Txt></Rise>
        <Rise delay={480}><Txt dim style={{ textAlign: 'center' }}>To the 57 present · {cfg.planned[0].name}</Txt></Rise>
      </View>
      <Rise delay={600}><Card style={{ marginTop: 24 }}>
        <Row gap={10}><Icon name="auto-awesome" color={c.greenText} /><Txt w="m" style={{ flex: 1 }}>Results fill in as students answer</Txt></Row>
        <Txt size={13} dim>Open till Sat 9 am. Nothing else to do. If many miss the same idea, it shows on this session as something that needs you.</Txt>
      </Card></Rise>
    </Screen>
  );
}
