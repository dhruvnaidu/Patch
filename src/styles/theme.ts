import { Platform } from 'react-native';
import { useGameStore } from '../store/useGameStore';

export const theme = {
  colors: {
    light: {
      background: '#F0FDF4',           // Soft mint light green background
      surface: '#ffffff',              // Clean white card background
      surfaceContainer: '#F1F5F9',     // Soft container gray
      surfaceContainerLow: '#E2E8F0',  // Soft outline gray
      primary: '#4ADE80',              // Pastel green primary
      secondary: '#60A5FA',            // Accent blue
      tertiary: '#F472B6',             // Accent pink
      outline: '#E2E8F0',              // Soft outline border
      border: '#F1F5F9',               // Warm card border
      shadow: '#4A3F35',               // Shadow color
      softCoral: '#F472B6',            // Accent pink daily special
      mint: '#acedd5',                 // Mint highlight
      mintDark: '#205041',
      lavender: '#e4d0ff',             // Lavender highlight
      lavenderDark: '#53397c',
      sunnyYellow: '#FBBF24',          // Peach-yellow/coral highlight
      coin: '#FBBF24',                 // Coin yellow
      text: '#0F172A',                 // Dark slate text
      textMuted: '#94A3B8',            // Muted slate text
    },
    dark: {
      background: '#112117',           // Deep emerald dark backdrop
      surface: '#1E293B',              // Dark card panel
      surfaceContainer: '#334155',     // Lighter slate container
      surfaceContainerLow: '#0F172A',  // Deepest slate-blue backdrop
      primary: '#4ADE80',              // Bright pastel green
      secondary: '#60A5FA',            // Bright accent blue
      tertiary: '#F472B6',             // Bright accent pink
      outline: '#334155',              // Dark outline border
      border: '#1E293B',               // Dark card border
      shadow: '#020617',               // Darker shadow
      softCoral: '#F472B6',            // Daily challenge bright coral
      mint: '#1C3D32',                 // Dark mint background
      mintDark: '#A7F3D0',             // Light mint text
      lavender: '#2F2440',             // Dark lavender background
      lavenderDark: '#E9D5FF',         // Light lavender text
      sunnyYellow: '#FBBF24',          // Yellow highlight
      coin: '#FBBF24',
      text: '#F8FAFC',                 // Off-white text
      textMuted: '#64748B',            // Muted slate text
    }
  },
  fontFamily: {
    display: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    body: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },
  borderRadius: {
    default: 8,
    lg: 16,
    xl: 24,
    xxl: 32,
    full: 9999,
  },
  shadows: {
    tactile: Platform.select({
      ios: {
        shadowColor: '#4ADE80',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      default: {},
    }),
    floating: Platform.select({
      ios: {
        shadowColor: '#60A5FA',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
      default: {},
    }),
    btn3D: (color: string, shadowColor: string) => ({
      backgroundColor: color,
      borderBottomWidth: 5,
      borderBottomColor: shadowColor,
    }),
  },
  stitchedBorder: {
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed' as const,
  },
  gradients: {
    light: {
      background: ['#F0FDF4', '#FFFFFF'] as [string, string], // Cozy mint-white gradient
      mint: ['#E8FDF0', '#acedd5'] as [string, string],       // Soft mint gradient
      lavender: ['#F3E9FF', '#e4d0ff'] as [string, string],   // Soft lavender gradient
      coral: ['#FFF5F5', '#F472B6'] as [string, string],       // Soft peach-pink gradient
    },
    dark: {
      background: ['#112117', '#0F172A'] as [string, string], // Deep dark slate-blue gradient
      mint: ['#1C3D32', '#142E26'] as [string, string],
      lavender: ['#2F2440', '#20182C'] as [string, string],
      coral: ['#3F201C', '#2F1512'] as [string, string],
    }
  },
};

export function useTheme() {
  const darkModeEnabled = useGameStore((state) => state.darkModeEnabled);
  const mode = darkModeEnabled ? 'dark' : 'light';
  
  return {
    colors: theme.colors[mode],
    gradients: theme.gradients[mode],
    borderRadius: theme.borderRadius,
    shadows: theme.shadows,
    stitchedBorder: {
      ...theme.stitchedBorder,
      borderColor: theme.colors[mode].outline
    },
    fontFamily: theme.fontFamily,
    isDark: darkModeEnabled
  };
}
