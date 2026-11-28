// Photo-led detail screen: full-bleed course photo under the status bar, a floating header with a blurred back chip,
// parallax as you scroll, then the header settles into a sticky blurred bar (soft shadow + hairline) with the title.
// Tabs (passed as `sticky`) pin right under that bar. No gradients: blur does the scrim's job (Hive DS).
import React, { useRef, useState } from 'react';
import { Animated, Platform, Pressable, StatusBar, View, useWindowDimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { router, useIsFocused } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from './theme';
import { Cover, Icon, Txt } from './ui';

const ABlur = Animated.createAnimatedComponent(BlurView);

export function HeroScreen({ id, glyph, small, title, sub, sticky, children }) {
  const c = useTheme(), ins = useSafeAreaInsets(), { width } = useWindowDimensions();
  const y = useRef(new Animated.Value(0)).current;
  const BAR = ins.top + 56, H = Math.round(width * 0.62);        // photo height ~ 16:10
  const fade = H - BAR - 24;                                      // bar is fully solid once the photo is almost gone
  const solid = y.interpolate({ inputRange: [fade - 60, fade], outputRange: [0, 1], extrapolate: 'clamp' });
  const focused = useIsFocused(); // only the screen on top may set the status bar
  const [lightBar, setLightBar] = useState(true), [tabsY, setTabsY] = useState(9999), [pinned, setPinned] = useState(false); // status bar: light over the photo, theme colour once the bar is solid
  const back = () => (router.canGoBack() ? router.back() : router.replace('/courses'));

  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      {focused ? <StatusBar barStyle={lightBar || c.dark ? 'light-content' : 'dark-content'} /> : null}
      {/* the photo, behind everything: parallax up, stretch on pull-down */}
      <Animated.View renderToHardwareTextureAndroid style={{ position: 'absolute', top: 0, left: 0, right: 0, height: H, transform: [
        { translateY: y.interpolate({ inputRange: [-H, 0, H], outputRange: [-H / 2, 0, -H * 0.45], extrapolateRight: 'clamp' }) },
        { scale: y.interpolate({ inputRange: [-H, 0], outputRange: [2, 1], extrapolateRight: 'clamp' }) }] }}>
        <Cover id={id} glyph={glyph} height={H} radius={0} />
      </Animated.View>

      <Animated.ScrollView showsVerticalScrollIndicator={false} scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: true, listener: e => { const v = e.nativeEvent.contentOffset.y, l = v < fade - 30, p = v >= tabsY - BAR; if (l !== lightBar) setLightBar(l); if (p !== pinned) setPinned(p); } })}
        contentContainerStyle={{ paddingBottom: 32 }} style={{ flex: 1 }}>
        <View style={{ paddingTop: H - 20 }}>
          {/* the page rises over the photo with a rounded top */}
          <View style={{ backgroundColor: c.canvas, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 4 }}>
            {/* the big title hands over to the bar's title: it fades before it can slide under the bar */}
            <Animated.View renderToHardwareTextureAndroid style={{ opacity: y.interpolate({ inputRange: [fade - 110, fade - 40], outputRange: [1, 0], extrapolate: 'clamp' }) }}>
              {small ? <Txt size={12} dim>{small}</Txt> : null}
              <Txt w="s" size={26} style={{ lineHeight: 32 }}>{title}</Txt>
              {sub ? <Txt size={13} dim>{sub}</Txt> : null}
            </Animated.View>
          </View>
        </View>
        {sticky ? <View onLayout={e => setTabsY(e.nativeEvent.layout.y)} style={{ backgroundColor: c.canvas }}>{sticky}</View> : null}
        <View style={{ backgroundColor: c.canvas, minHeight: 600 }}>{children}</View>
      </Animated.ScrollView>

      {/* the tabs, pinned under the bar once the in-page copy scrolls up to it */}
      {sticky ? <Animated.View pointerEvents={pinned ? 'auto' : 'none'} style={{ position: 'absolute', top: BAR, left: 0, right: 0, backgroundColor: c.canvas,
        opacity: y.interpolate({ inputRange: [tabsY - BAR - 1, tabsY - BAR], outputRange: [0, 1], extrapolate: 'clamp' }),
        shadowColor: '#000', shadowOpacity: c.dark ? 0.4 : 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } }}>{sticky}</Animated.View> : null}
      {/* floating header: blurred chip over the photo, then a sticky blurred bar */}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: BAR }}>
        <Animated.View style={{ ...abs, opacity: solid, shadowColor: '#000', shadowOpacity: c.dark ? 0.5 : 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 0 }}>
          <ABlur intensity={Platform.OS === 'android' ? 60 : 80} tint={c.dark ? 'dark' : 'light'} style={abs} />
          <View style={{ ...abs, backgroundColor: c.canvas, opacity: Platform.OS === 'ios' ? 0.55 : 0.78 }} />
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, backgroundColor: c.hair }} />
        </Animated.View>
        <View style={{ position: 'absolute', left: 8, right: 8, bottom: 6, height: 44, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable onPress={back} hitSlop={6} accessibilityLabel="Back" style={{ width: 40, height: 40, borderRadius: 20, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
            <BlurView intensity={40} tint="dark" style={abs} />
            <Animated.View style={{ ...abs, backgroundColor: 'rgba(0,0,0,0.28)', opacity: solid.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }} />
            <Animated.View style={{ ...abs, backgroundColor: c.surface, opacity: solid }} />
            <View><Icon name="arrow-back" size={22} color="#fff" /><Animated.View style={{ position: 'absolute', opacity: solid }}><Icon name="arrow-back" size={22} color={c.ink} /></Animated.View></View>
          </Pressable>
          <Animated.View style={{ flex: 1, opacity: solid, transform: [{ translateY: solid.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] }}>
            <Txt w="s" size={17} numberOfLines={1}>{title}</Txt>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}
const abs = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
