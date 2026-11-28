import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { useStore } from '../../src/store';
import { useTheme, F } from '../../src/theme';
import { Icon } from '../../src/ui';

// Hive tab bar (kit-demo.css .tabbar): surface, hairline top, ink-2 labels, active = brand green text with a filled icon.
// Order and icons as the boards: Buzz (hive), Courses, Messages, Careers (students only), Me. Buzz, Messages, Careers are dead (faded 40%).
const TABS = [['buzz', 'Buzz', 'hive', 'hive', true], ['courses', 'Courses', 'menu-book', 'menu-book', false], ['messages', 'Messages', 'forum', 'forum', true],
  ['careers', 'Careers', 'bolt', 'bolt', true], ['me', 'Me', 'person-outline', 'person', false]];

export default function TabsLayout() {
  const c = useTheme(), { st } = useStore(), fac = st.role === 'faculty';
  return (
    <Tabs initialRouteName="courses"
      screenOptions={{ headerShown: false, tabBarActiveTintColor: c.greenText, tabBarInactiveTintColor: c.ink2,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.hair, borderTopWidth: 1, elevation: 0, shadowOpacity: 0, paddingTop: 6 },
        tabBarLabelStyle: { fontFamily: F.r, fontSize: 11, lineHeight: 14 }, sceneStyle: { backgroundColor: c.canvas } }}>
      {TABS.map(([name, title, icon, iconOn, dead]) => (
        <Tabs.Screen key={name} name={name} options={{ title,
          tabBarLabelStyle: { fontFamily: F.r, fontSize: 11, lineHeight: 14 },
          tabBarIcon: ({ color, focused }) => <Icon name={focused ? iconOn : icon} color={color} size={24} />,
          ...(name === 'careers' && fac ? { tabBarButton: () => null, tabBarItemStyle: { display: 'none' } } : dead ? { tabBarButton: p => <View style={[p.style, { flex: 1, opacity: 0.4 }]} pointerEvents="none">{p.children}</View> } : {}) }} />
      ))}
    </Tabs>
  );
}
