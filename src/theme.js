// Hive DS tokens (mocks/v10-demo/kit-base.css; dark from css/z-dark.css). Green = actions + progress only, honey = rewards only.
import { useColorScheme } from 'react-native';

const light = {
  green: '#65a66f', greenZone: '#e6f2e3', greenTint: '#99d4a2', greenText: '#387342',
  honey: '#edc752', onHoney: '#5c3d1e', ink: '#161616', ink2: '#686a69', ink3: '#8f9190',
  canvas: '#f1f1ef', surface: '#ffffff', sunken: '#f4f4f3', hair: 'rgba(0,0,0,0.09)', strong: 'rgba(0,0,0,0.16)',
  caution: '#b45309', cautionBg: '#fdf3e7', neg: '#c2410c', negBg: '#fdecea',
  l: ['#eeeeee', '#e6f2e3', '#99d4a2', '#65a66f', '#387342'], // Not enough, Emerging, Developing, Proficient, Mastered (= --l5..--l1)
  onL: ['#686a69', '#387342', '#161616', '#ffffff', '#ffffff'], // text/number on each level fill
  deep: '#387342', onGreen: '#ffffff', onDeep: '#edc752', // Mastered disc: deep green with the honey star
  hairStrong: 'rgba(0,0,0,0.16)', scrim: '#3d3d40', onScrim: '#ffffff',
  dark: false,
};
const dark = {
  green: '#65a66f', greenZone: '#1f2a1c', greenTint: '#99d4a2', greenText: '#8fcb98',
  honey: '#edc752', onHoney: '#4a3016', ink: '#f5f0e6', ink2: '#bdb5a7', ink3: '#bdb5a7',
  canvas: '#15120e', surface: '#211d17', sunken: '#2b261f', hair: 'rgba(255,255,255,0.10)', strong: '#7a7263',
  caution: '#f0913a', cautionBg: '#2e1f10', neg: '#f0705c', negBg: '#331714',
  l: ['#2e2922', '#3f5c3a', '#99d4a2', '#65a66f', '#8fcb98'], // Emerging lifted from z-dark #1f2a1c so it shows on the dark track
  onL: ['#bdb5a7', '#f5f0e6', '#161616', '#ffffff', '#161616'],
  deep: '#387342', onGreen: '#ffffff', onDeep: '#edc752',
  hairStrong: '#7a7263', scrim: '#2b261f', onScrim: '#f5f0e6',
  dark: true,
};
export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);

export const F = { r: 'Poppins_400Regular', m: 'Poppins_500Medium', s: 'Poppins_600SemiBold' };
export const LEVEL_NAMES = ['Not enough answers', 'Emerging', 'Developing', 'Proficient', 'Mastered'];
