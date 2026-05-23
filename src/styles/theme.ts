import { Platform } from 'react-native';
import { useGameStore } from '../store/useGameStore';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerLow: string;
  primary: string;
  secondary: string;
  tertiary: string;
  outline: string;
  border: string;
  shadow: string;
  softCoral: string;
  mint: string;
  mintDark: string;
  lavender: string;
  lavenderDark: string;
  sunnyYellow: string;
  coin: string;
  text: string;
  textMuted: string;
}

export interface ThemeGradients {
  background: [string, string];
  mint: [string, string];
  lavender: [string, string];
  coral: [string, string];
}

export const PALETTES_CONFIG: Record<
  string,
  {
    light: ThemeColors;
    dark: ThemeColors;
    gradients: { light: ThemeGradients; dark: ThemeGradients };
    patchColors: { light: string[]; dark: string[] };
  }
> = {
  'Default': {
    light: {
      background: '#F0FDF4',
      surface: '#ffffff',
      surfaceContainer: '#F1F5F9',
      surfaceContainerLow: '#E2E8F0',
      primary: '#4ADE80', // Sage green accent
      secondary: '#60A5FA', // Sky blue
      tertiary: '#F472B6', // Lavender/pink
      outline: '#E2E8F0',
      border: '#F1F5F9',
      shadow: '#4A3F35',
      softCoral: '#F472B6',
      mint: '#acedd5',
      mintDark: '#205041',
      lavender: '#e4d0ff',
      lavenderDark: '#53397c',
      sunnyYellow: '#FBBF24',
      coin: '#FBBF24',
      text: '#0F172A',
      textMuted: '#94A3B8',
    },
    dark: {
      background: '#112117',
      surface: '#1E293B',
      surfaceContainer: '#334155',
      surfaceContainerLow: '#0F172A',
      primary: '#4ADE80',
      secondary: '#60A5FA',
      tertiary: '#F472B6',
      outline: '#334155',
      border: '#1E293B',
      shadow: '#020617',
      softCoral: '#F472B6',
      mint: '#1C3D32',
      mintDark: '#A7F3D0',
      lavender: '#2F2440',
      lavenderDark: '#E9D5FF',
      sunnyYellow: '#FBBF24',
      coin: '#FBBF24',
      text: '#F8FAFC',
      textMuted: '#64748B',
    },
    gradients: {
      light: {
        background: ['#F0FDF4', '#FFFFFF'],
        mint: ['#E8FDF0', '#acedd5'],
        lavender: ['#F3E9FF', '#e4d0ff'],
        coral: ['#FFF5F5', '#F472B6'],
      },
      dark: {
        background: ['#112117', '#0F172A'],
        mint: ['#1C3D32', '#142E26'],
        lavender: ['#2F2440', '#20182C'],
        coral: ['#3F201C', '#2F1512'],
      },
    },
    patchColors: {
      light: ['#D1E8E2', '#F1E3D3', '#E2D1F9', '#C5DCA0', '#F5C2C2', '#B3E5FC', '#FFF9C4', '#E8F5E9'],
      dark: ['#1E3B33', '#3E3227', '#36254F', '#2C3E1F', '#4E2929', '#1C3D52', '#4E461A', '#1B3822'],
    },
  },
  'Terra': {
    light: {
      background: '#FDF6F0', // Soft peach warm background
      surface: '#ffffff',
      surfaceContainer: '#FCEBE6',
      surfaceContainerLow: '#EED9D0',
      primary: '#E07A5F', // Terracotta warm accent
      secondary: '#F4A261', // Soft peach/orange
      tertiary: '#E9C46A', // Sand gold
      outline: '#F2DFD7',
      border: '#F9ECE6',
      shadow: '#5C3D35',
      softCoral: '#E07A5F',
      mint: '#E8F2EF',
      mintDark: '#205041',
      lavender: '#FDF0E8',
      lavenderDark: '#53397c',
      sunnyYellow: '#E9C46A',
      coin: '#E9C46A',
      text: '#3D2018',
      textMuted: '#967A73',
    },
    dark: {
      background: '#2F1C18', // Deep terracotta dark
      surface: '#3F2722',
      surfaceContainer: '#543630',
      surfaceContainerLow: '#20110F',
      primary: '#F4A261',
      secondary: '#E07A5F',
      tertiary: '#E9C46A',
      outline: '#543630',
      border: '#3F2722',
      shadow: '#140806',
      softCoral: '#F4A261',
      mint: '#2F1C18',
      mintDark: '#A7F3D0',
      lavender: '#3F2722',
      lavenderDark: '#E9D5FF',
      sunnyYellow: '#E9C46A',
      coin: '#E9C46A',
      text: '#FDF6F0',
      textMuted: '#B89B95',
    },
    gradients: {
      light: {
        background: ['#FDF6F0', '#FFFFFF'],
        mint: ['#E8F2EF', '#C5DCA0'],
        lavender: ['#FDF0E8', '#CFBAF0'],
        coral: ['#FFF5F5', '#E07A5F'],
      },
      dark: {
        background: ['#2F1C18', '#20110F'],
        mint: ['#1C3D32', '#142E26'],
        lavender: ['#2F2440', '#20182C'],
        coral: ['#543630', '#20110F'],
      },
    },
    patchColors: {
      light: ['#FAD2E1', '#E8AEB7', '#F1E3D3', '#CFBAF0', '#A3C4F3', '#90DBF4', '#B9FBC0', '#FFF9C4'],
      dark: ['#5E3539', '#543630', '#4A3B32', '#3B2F4A', '#273C4D', '#1B3E4A', '#243F2A', '#4A411B'],
    },
  },
  'Midnight': {
    light: {
      background: '#EDF2F7', // Muted ice-blue
      surface: '#ffffff',
      surfaceContainer: '#E2E8F0',
      surfaceContainerLow: '#CBD5E1',
      primary: '#1A365D', // Dark navy accent
      secondary: '#3182CE', // Bright blue
      tertiary: '#9F7AEA', // Soft violet
      outline: '#E2E8F0',
      border: '#EDF2F7',
      shadow: '#0A1128',
      softCoral: '#9F7AEA',
      mint: '#E6FFFA',
      mintDark: '#234E52',
      lavender: '#FAF5FF',
      lavenderDark: '#553C9A',
      sunnyYellow: '#ECC94B',
      coin: '#ECC94B',
      text: '#0F172A',
      textMuted: '#718096',
    },
    dark: {
      background: '#0B132B', // Deep space navy
      surface: '#1C2541',
      surfaceContainer: '#3A506B',
      surfaceContainerLow: '#070D1F',
      primary: '#5BC0BE', // Aquamarine teal
      secondary: '#3A506B',
      tertiary: '#6FFFE9',
      outline: '#2A3454',
      border: '#1C2541',
      shadow: '#02040A',
      softCoral: '#6FFFE9',
      mint: '#1E3B33',
      mintDark: '#A7F3D0',
      lavender: '#2F2440',
      lavenderDark: '#E9D5FF',
      sunnyYellow: '#FBBF24',
      coin: '#FBBF24',
      text: '#F8FAFC',
      textMuted: '#8D99AE',
    },
    gradients: {
      light: {
        background: ['#EDF2F7', '#FFFFFF'],
        mint: ['#E6FFFA', '#B2F5EA'],
        lavender: ['#FAF5FF', '#E9D8FD'],
        coral: ['#FFF5F5', '#FEB2B2'],
      },
      dark: {
        background: ['#0B132B', '#070D1F'],
        mint: ['#1E3B33', '#0F2620'],
        lavender: ['#2F2440', '#1C1526'],
        coral: ['#3A506B', '#070D1F'],
      },
    },
    patchColors: {
      light: ['#A0AEC0', '#718096', '#90CDF4', '#BEE3F8', '#E9D8FD', '#D6BCFA', '#F7FAFC', '#E2E8F0'],
      dark: ['#1C2D42', '#2A3B50', '#1A365D', '#2B4C7E', '#3F3D56', '#4A3F5E', '#1D2436', '#2D3748'],
    },
  },
  'Cherry': {
    light: {
      background: '#FFF0F5', // Soft pink rose/cherry backdrop
      surface: '#ffffff',
      surfaceContainer: '#FFE4E1',
      surfaceContainerLow: '#FCD8DC',
      primary: '#FF6B8B', // Soft cherry pink
      secondary: '#FF8E53', // Warm peach
      tertiary: '#D5BAFF', // Soft purple
      outline: '#FFE4E1',
      border: '#FFF0F5',
      shadow: '#5C1D2A',
      softCoral: '#FF6B8B',
      mint: '#E8FDF0',
      mintDark: '#205041',
      lavender: '#FFF0F5',
      lavenderDark: '#53397c',
      sunnyYellow: '#FFB900',
      coin: '#FFB900',
      text: '#4D0F28',
      textMuted: '#A37081',
    },
    dark: {
      background: '#2B0E17', // Deep dark cherry
      surface: '#3F1624',
      surfaceContainer: '#542031',
      surfaceContainerLow: '#1A060C',
      primary: '#FF8E8B',
      secondary: '#FF6B8B',
      tertiary: '#D5BAFF',
      outline: '#542031',
      border: '#3F1624',
      shadow: '#0F0307',
      softCoral: '#FF8E8B',
      mint: '#243A2C',
      mintDark: '#A7F3D0',
      lavender: '#3B243D',
      lavenderDark: '#E9D5FF',
      sunnyYellow: '#FBBF24',
      coin: '#FBBF24',
      text: '#FFF0F5',
      textMuted: '#C29EA8',
    },
    gradients: {
      light: {
        background: ['#FFF0F5', '#FFFFFF'],
        mint: ['#E8FDF0', '#C5DCA0'],
        lavender: ['#FFF0F5', '#CFBAF0'],
        coral: ['#FFF5F5', '#FF6B8B'],
      },
      dark: {
        background: ['#2B0E17', '#1A060C'],
        mint: ['#243A2C', '#0F2617'],
        lavender: ['#3B243D', '#1C101E'],
        coral: ['#542031', '#1A060C'],
      },
    },
    patchColors: {
      light: ['#FFB3BA', '#FFDFBA', '#FFFFBA', '#BFFCC6', '#FFC6FF', '#E8AEB7', '#FCEBEB', '#B3E5FC'],
      dark: ['#69353E', '#614B3B', '#5A5E3F', '#37573E', '#5B3E69', '#5E3E4B', '#5A3E3E', '#294B5E'],
    },
  },
  'Forest': {
    light: {
      background: '#E8F5E9', // Soft forest green
      surface: '#ffffff',
      surfaceContainer: '#C8E6C9',
      surfaceContainerLow: '#A5D6A7',
      primary: '#2E7D32', // Forest emerald green
      secondary: '#81C784',
      tertiary: '#FBBF24',
      outline: '#C8E6C9',
      border: '#E8F5E9',
      shadow: '#0F3013',
      softCoral: '#E07A5F',
      mint: '#D1E8E2',
      mintDark: '#1B5E20',
      lavender: '#E8EAF6',
      lavenderDark: '#283593',
      sunnyYellow: '#FBBF24',
      coin: '#FBBF24',
      text: '#0D2C11',
      textMuted: '#607D8B',
    },
    dark: {
      background: '#0D1F11', // Deep dark forest
      surface: '#1A3322',
      surfaceContainer: '#2E543A',
      surfaceContainerLow: '#071009',
      primary: '#81C784',
      secondary: '#2E7D32',
      tertiary: '#FBBF24',
      outline: '#2E543A',
      border: '#1A3322',
      shadow: '#020503',
      softCoral: '#E07A5F',
      mint: '#1C3D32',
      mintDark: '#A7F3D0',
      lavender: '#242F40',
      lavenderDark: '#E9D5FF',
      sunnyYellow: '#FBBF24',
      coin: '#FBBF24',
      text: '#E8F5E9',
      textMuted: '#84A18F',
    },
    gradients: {
      light: {
        background: ['#E8F5E9', '#FFFFFF'],
        mint: ['#E8FDF0', '#D1E8E2'],
        lavender: ['#E8EAF6', '#C5CAE9'],
        coral: ['#FFF5F5', '#FF8A65'],
      },
      dark: {
        background: ['#0D1F11', '#071009'],
        mint: ['#1C3D32', '#0C2018'],
        lavender: ['#242F40', '#111721'],
        coral: ['#2E543A', '#071009'],
      },
    },
    patchColors: {
      light: ['#C8E6C9', '#A5D6A7', '#81C784', '#66BB6A', '#D1E8E2', '#FFF9C4', '#F1E3D3', '#B2DFDB'],
      dark: ['#1E3D24', '#274E31', '#32663F', '#3F804F', '#1C3D32', '#4E4823', '#4D3E32', '#1B3E3C'],
    },
  },
};

export const theme = {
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
  fontFamily: {
    display: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    body: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },
};

export function useTheme() {
  const darkModeEnabled = useGameStore((state) => state.darkModeEnabled);
  const equippedPalette = useGameStore((state) => state.equippedPalette);

  // Fallback to Default if the equipped palette doesn't exist
  const selectedPaletteKey = PALETTES_CONFIG[equippedPalette] ? equippedPalette : 'Default';
  const paletteConfig = PALETTES_CONFIG[selectedPaletteKey];

  const mode = darkModeEnabled ? 'dark' : 'light';

  return {
    colors: paletteConfig[mode],
    gradients: paletteConfig.gradients[mode],
    patchColors: paletteConfig.patchColors[mode],
    borderRadius: theme.borderRadius,
    shadows: theme.shadows,
    stitchedBorder: {
      ...theme.stitchedBorder,
      borderColor: paletteConfig[mode].outline,
    },
    fontFamily: theme.fontFamily,
    isDark: darkModeEnabled,
  };
}
