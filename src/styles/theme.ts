import { Platform, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useUnistyles } from 'react-native-unistyles';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerLow: string;
  surfaceRaised: string;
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
  textSecondary: string;
}

export interface ThemeGradients {
  background: [string, string];
  mint: [string, string];
  lavender: [string, string];
  coral: [string, string];
}

export interface PatchTheme {
  fill: string;
  border: string;
  text: string;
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
      background: '#F7F2F0',
      surface: '#ffffff',
      surfaceContainer: '#F7F2F0',
      surfaceContainerLow: '#EDE8E8',
      surfaceRaised: '#EDE8E8',
      primary: '#534AB7',
      secondary: '#7F77DD',
      tertiary: '#D85A30',
      outline: '#EDE8E8',
      border: '#F4F4F4',
      shadow: '#000000',
      softCoral: '#F5C4B3',
      mint: '#DFF5EE',
      mintDark: '#0A5C42',
      lavender: '#EDE8FC',
      lavenderDark: '#3C2A8A',
      sunnyYellow: '#EF9F27',
      coin: '#EF9F27',
      text: '#3B1A1A',
      textMuted: '#444444',
      textSecondary: '#888888',
    },
    dark: {
      background: '#0D0D0D',
      surface: '#141414',
      surfaceContainer: '#1A1A1A',
      surfaceContainerLow: '#0D0D0D',
      surfaceRaised: '#1A1A1A',
      primary: '#534AB7',
      secondary: '#7F77DD',
      tertiary: '#D85A30',
      outline: '#1E1E1E',
      border: '#2A2A2A',
      shadow: '#000000',
      softCoral: '#D85A30',
      mint: '#091912',
      mintDark: '#5DCAA5',
      lavender: '#1C1A3A',
      lavenderDark: '#AFA9EC',
      sunnyYellow: '#EF9F27',
      coin: '#EF9F27',
      text: '#F5F3EE',
      textMuted: '#444444',
      textSecondary: '#888888',
    },
    gradients: {
      light: {
        background: ['#F7F2F0', '#FFFFFF'],
        mint: ['#DFF5EE', '#B8E8D8'],
        lavender: ['#EDE8FC', '#D4CCFA'],
        coral: ['#FFF3E8', '#F5C4B3'],
      },
      dark: {
        background: ['#0D0D0D', '#141414'],
        mint: ['#091912', '#0A1F18'],
        lavender: ['#1C1A3A', '#12112A'],
        coral: ['#1A1200', '#412402'],
      },
    },
    patchColors: {
      light: ['#EDE8FC', '#DFF5EE', '#FFF3E8', '#F4F4F4', '#D4CCFA', '#B8E8D8', '#F5C4B3', '#CCCCCC'],
      dark: ['#26215C', '#04342C', '#4A1B0C', '#412402', '#4B1528', '#534AB7', '#0F6E56', '#993C1D'],
    },
  },
  'Terra': {
    light: {
      background: '#FDF6F0',
      surface: '#ffffff',
      surfaceContainer: '#FCEBE6',
      surfaceContainerLow: '#EED9D0',
      surfaceRaised: '#EED9D0',
      primary: '#E07A5F',
      secondary: '#F4A261',
      tertiary: '#E9C46A',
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
      textSecondary: '#967A73',
    },
    dark: {
      background: '#2F1C18',
      surface: '#3F2722',
      surfaceContainer: '#543630',
      surfaceContainerLow: '#20110F',
      surfaceRaised: '#543630',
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
      textSecondary: '#B89B95',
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
      background: '#EDF2F7',
      surface: '#ffffff',
      surfaceContainer: '#E2E8F0',
      surfaceContainerLow: '#CBD5E1',
      surfaceRaised: '#CBD5E1',
      primary: '#1A365D',
      secondary: '#3182CE',
      tertiary: '#9F7AEA',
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
      textSecondary: '#718096',
    },
    dark: {
      background: '#0B132B',
      surface: '#1C2541',
      surfaceContainer: '#3A506B',
      surfaceContainerLow: '#070D1F',
      surfaceRaised: '#3A506B',
      primary: '#5BC0BE',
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
      textSecondary: '#8D99AE',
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
      background: '#FFF0F5',
      surface: '#ffffff',
      surfaceContainer: '#FFE4E1',
      surfaceContainerLow: '#FCD8DC',
      surfaceRaised: '#FCD8DC',
      primary: '#FF6B8B',
      secondary: '#FF8E53',
      tertiary: '#D5BAFF',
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
      textSecondary: '#A37081',
    },
    dark: {
      background: '#2B0E17',
      surface: '#3F1624',
      surfaceContainer: '#542031',
      surfaceContainerLow: '#1A060C',
      surfaceRaised: '#542031',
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
      textSecondary: '#C29EA8',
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
      background: '#E8F5E9',
      surface: '#ffffff',
      surfaceContainer: '#C8E6C9',
      surfaceContainerLow: '#A5D6A7',
      surfaceRaised: '#A5D6A7',
      primary: '#2E7D32',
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
      textSecondary: '#607D8B',
    },
    dark: {
      background: '#0D1F11',
      surface: '#1A3322',
      surfaceContainer: '#2E543A',
      surfaceContainerLow: '#071009',
      surfaceRaised: '#2E543A',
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
      textSecondary: '#84A18F',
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

// Base Theme Settings
const baseThemeUtils = {
  borderRadius: {
    default: 8,
    lg: 16,
    xl: 24,
    xxl: 32,
    full: 9999,
  },
  fontFamily: {
    display: 'Nunito_700Bold',
    body: 'Nunito_600SemiBold',
  },
  stitchedBorder: (outlineColor: string) => ({
    borderWidth: 1.5,
    borderColor: outlineColor,
    borderStyle: 'dashed' as const,
  }),
  plushShadow: (highlightColor: string, shadowColor: string) => ({
    // Inner highlight for a padded fabric look
    borderTopWidth: 2,
    borderTopColor: highlightColor,
    // Soft outer drop shadow
    ...Platform.select({
      ios: {
        shadowColor: shadowColor,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  }),
};

// Map each palette config into a Unistyles theme
const buildTheme = (palette: keyof typeof PALETTES_CONFIG, mode: 'light' | 'dark') => {
  const config = PALETTES_CONFIG[palette];

  // Custom patch themes for Default dark and light
  let patchThemes: PatchTheme[] = [];
  if (palette === 'Default') {
    if (mode === 'dark') {
      patchThemes = [
        { fill: '#1C1A3A', border: '#534AB7', text: '#AFA9EC' }, // Purple
        { fill: '#091912', border: '#0F6E56', text: '#5DCAA5' }, // Teal
        { fill: '#1E0D08', border: '#993C1D', text: '#F0997B' }, // Coral
        { fill: '#1A1000', border: '#854F0B', text: '#EF9F27' }, // Amber
        { fill: '#1E0918', border: '#993556', text: '#ED93B1' }, // Pink
      ];
    } else {
      patchThemes = [
        { fill: '#EDE8FC', border: '#534AB7', text: '#3C2A8A' }, // Purple
        { fill: '#DFF5EE', border: '#0F6E56', text: '#0A5C42' }, // Teal
        { fill: '#FFF3E8', border: '#993C1D', text: '#D85A30' }, // Coral
        { fill: '#FFF9C4', border: '#854F0B', text: '#EF9F27' }, // Amber
        { fill: '#FCEBEB', border: '#993556', text: '#FF6B8B' }, // Pink
      ];
    }
  } else {
    // Generate default patch themes based on the theme's patchColors
    const colors = config.patchColors[mode];
    patchThemes = colors.map((col, idx) => {
      // Pick a border color (if 8 colors, pick opposite half; else use primary)
      const borderCol = colors[(idx + 4) % colors.length] || config[mode].primary;
      const textCol = mode === 'dark' ? '#FFFFFF' : '#000000';
      return { fill: col, border: borderCol, text: textCol };
    });
  }

  return {
    name: `${palette.toLowerCase()}${mode === 'dark' ? 'Dark' : 'Light'}`,
    isDark: mode === 'dark',
    colors: config[mode],
    gradients: config.gradients[mode],
    patchColors: config.patchColors[mode],
    patchThemes,
    ...baseThemeUtils,
  };
};

const appThemes = {
  defaultLight: buildTheme('Default', 'light'),
  defaultDark: buildTheme('Default', 'dark'),
  terraLight: buildTheme('Terra', 'light'),
  terraDark: buildTheme('Terra', 'dark'),
  midnightLight: buildTheme('Midnight', 'light'),
  midnightDark: buildTheme('Midnight', 'dark'),
  cherryLight: buildTheme('Cherry', 'light'),
  cherryDark: buildTheme('Cherry', 'dark'),
  forestLight: buildTheme('Forest', 'light'),
  forestDark: buildTheme('Forest', 'dark'),
};

const breakpoints = {
  xs: 0,
  sm: 300,
  md: 500,
  lg: 800,
  xl: 1200
};

type AppBreakpoints = typeof breakpoints;
type AppThemes = typeof appThemes;

declare module 'react-native-unistyles' {
  export interface UnistylesBreakpoints extends AppBreakpoints {}
  export interface UnistylesThemes extends AppThemes {}
}

StyleSheet.configure({
  breakpoints,
  themes: appThemes,
  settings: {
    initialTheme: 'defaultLight',
    adaptiveThemes: false // We control this manually via ThemeSync.tsx + Zustand
  }
});

// For gradual migration of old components that still import useTheme() directly
export function useTheme() {
  const { theme } = useUnistyles();
  
  return {
    colors: theme.colors,
    gradients: theme.gradients,
    patchColors: theme.patchColors,
    patchThemes: theme.patchThemes,
    borderRadius: theme.borderRadius,
    fontFamily: theme.fontFamily,
    stitchedBorder: theme.stitchedBorder(theme.colors.outline),
    isDark: theme.isDark,
    // Provide old shadow implementations as fallback for non-migrated components
    shadows: {
      tactile: Platform.select({
        ios: { shadowColor: '#4ADE80', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 8 },
        android: { elevation: 4 },
        default: {},
      }),
      floating: Platform.select({
        ios: { shadowColor: '#60A5FA', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 16 },
        android: { elevation: 8 },
        default: {},
      }),
      btn3D: (color: string, shadowColor: string) => ({
        backgroundColor: color,
        borderBottomWidth: 5,
        borderBottomColor: shadowColor,
      }),
    }
  };
}
