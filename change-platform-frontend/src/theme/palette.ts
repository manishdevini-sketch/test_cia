'use client';

import { alpha } from '@mui/material/styles';
import { ICMPColors, cmpColors } from './customCMPColorsAndProps';

// ----------------------------------------------------------------------

function createGradient(color1: string, color2: string) {
  return `linear-gradient(to bottom, ${color1}, ${color2})`;
}

export type ColorSchema = 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';

interface GradientsPaletteOptions {
  primary: string;
  info: string;
  success: string;
  warning: string;
  error: string;
  blurTop: string;
  blurBottom: string;
}

interface ChartPaletteOptions {
  violet: {
    0: string;
  };
  blue: {
    0: string;
  };
  green: {
    0: string;
  };
  yellow: {
    0: string;
  };
  red: {
    0: string;
  };
}

declare module '@mui/material/styles/createPalette' {
  interface IconPalette {
    lightblue: string;
    blue: string;
    lightgreen: string;
    orange: string;
    lightViolet: string;
    pastelPink: string;
    darkVioletOpacity: string;
  }

  interface ChipPaletteFormat {
    backgroundColor: string;
    fontColor: string;
  }

  interface ChipColor {
    default: ChipPaletteFormat;
    medium: ChipPaletteFormat;
    high: ChipPaletteFormat;
    primaryRed: ChipPaletteFormat;
    primaryBlue: ChipPaletteFormat;
    primaryYellow: ChipPaletteFormat;
    primaryGreen: ChipPaletteFormat;
  }

  interface TypeBackground {
    neutral: string;
  }
  interface SimplePaletteColorOptions {
    lighter: string;
    darker: string;
  }
  interface PaletteColor {
    lighter: string;
    darker: string;
    background: string;
  }
  interface Palette {
    gradients: GradientsPaletteOptions;
    stakeholderChart: string[];
    chart: ChartPaletteOptions;
    cmp: ICMPColors;
    chip: ChipColor;
    icon: IconPalette;
  }
  interface PaletteOptions {
    gradients: GradientsPaletteOptions;
    chart: ChartPaletteOptions;
  }
}

declare module '@mui/material' {
  interface Color {
    0: string;
    500_8: string;
    500_12: string;
    500_16: string;
    500_24: string;
    500_32: string;
    500_48: string;
    500_56: string;
    500_80: string;
  }
}

// SETUP COLORS
const PRIMARY = {
  lighter: '#EBD6FD',
  light: '#B985F4',
  main: '#7635dc',
  dark: '#431A9E',
  darker: '#200A69',
  contrastText: '#fff',
  background: '#fff',
};
const SECONDARY = {
  lighter: '#D6E4FF',
  light: '#84A9FF',
  main: '#3366FF',
  dark: '#1939B7',
  darker: '#091A7A',
};
const INFO = {
  lighter: '#D0F2FF',
  light: '#74CAFF',
  main: '#1890FF',
  dark: '#0C53B7',
  darker: '#04297A',
};
const SUCCESS = {
  lighter: '#E9FCD4',
  light: '#AAF27F',
  main: '#54D62C',
  dark: '#229A16',
  darker: '#08660D',
  100: '#2AAD2A',
};
const WARNING = {
  lighter: '#FFF7CD',
  light: '#FFE16A',
  main: '#FFC107',
  dark: '#B78103',
  darker: '#7A4F01',
  100: '#E99A3A',
};
const ERROR = {
  lighter: '#FFE7D9',
  light: '#FFA48D',
  main: '#FF4842',
  dark: '#B72136',
  darker: '#7A0C2E',
  100: '#FF655C',
  200: '#EB5757',
  200_08: alpha('#EB5757', 0.08),
  300: '#D9332A',
  400: '#610000',
};

const GREY = {
  0: '#FFFFFF',
  50: '#ECECED',
  75: '#FAFAFA',
  100: '#F9FAFB',
  125: '#F5F9FF',
  200: '#F4F6F8',
  300: '#DFE3E8',
  325: '#D9D9D9',
  350: '#F5F5F5',
  375: '#CCCBCE',
  400: '#C4CDD5',
  425: '#635F67',
  450: '#4F4B53',
  475: '#3C3A45',
  475_1: alpha('#3C3A45', 0.1),
  500: '#919EAB',
  600: '#637381',
  625: '#9F9BA3',
  650: '#837F89',
  700: '#454F5B',
  750: '#505050',
  800: '#212B36',
  825: '#272530',
  825_38: alpha('#272530', 0.38),
  850: '#817D85',
  875: '#B3B2B5',
  900: '#161C24',
  950: '#13111C',
  500_8: alpha('#919EAB', 0.08),
  500_12: alpha('#919EAB', 0.12),
  500_16: alpha('#919EAB', 0.16),
  500_24: alpha('#919EAB', 0.24),
  500_32: alpha('#919EAB', 0.32),
  500_48: alpha('#919EAB', 0.48),
  500_56: alpha('#919EAB', 0.56),
  500_80: alpha('#919EAB', 0.8),
  550_15: alpha('#4F4B53', 0.15),
  1000: '#3B3944',
  1000_1: alpha('#3B3944', 0.1),
  1100: '#DCDCDB',
  1150: '#EBF5FF',
  1200: '#E9E9EA',
  1225: '#39393D',
  1250: '#EEEDEB',
  1275: '#F2F2F2',
  1300: '#B9B9B9',
  1350: '#F7F7F6',
  1400: '#FFF7',
  1450: '#FFF5',
  1500: '#707070',
  1550: '#E5E5E6',
  1600: '#B2B1B4',
  1650: '#65626A',
  1700: '#313034',
  1800: '#58565D',
  1900: alpha('#E5E4E7', 0.4),
  1950: '#E5E4E7',
  2000: '#4B4950',
  2050: '#98959D',
};

const GRADIENTS = {
  primary: createGradient(PRIMARY.light, PRIMARY.main),
  info: createGradient(INFO.light, INFO.main),
  success: createGradient(SUCCESS.light, SUCCESS.main),
  warning: createGradient(WARNING.light, WARNING.main),
  error: createGradient(ERROR.light, ERROR.main),
  //Add a blur effect
  blurTop: 'linear-gradient(180deg, #F5F5F5 31%, rgba(240, 240, 240, 0) 100%)',
  blurBottom: 'linear-gradient(0deg, #F5F5F5 33%, rgba(240, 240, 240, 0) 100%)',
};

const CHART_COLORS = {
  violet: {
    0: '#826AF9',
    1: '#9E86FF',
    2: '#D0AEFF',
    3: '#F7D2FF',
    4: '#A100FF',
    5: '#562CD9',
    6: '#BDADF0',
    7: '#7857E0',
    8: '#331886',
    9: '#E0D8F8',
    10: '#6941E4',
    11: '#8C41E1',
    12: '#AA69F5',
    13: '#7733FF',
  },
  blue: {
    0: '#2D99FF',
    1: '#83CFFF',
    2: '#A5F3FF',
    3: '#CCFAFF',
    4: '#3280FC',
    5: '#5FBBD8',
    6: '#0041F0',
    7: '#A8DBFF',
    8: '#5694F8',
    9: '#35AACF',
    10: '#0044C0',
  },
  green: {
    0: '#2CD9C5',
    1: '#60F1C8',
    2: '#A4F7CC',
    3: '#C0F2DC',
    4: '#2ECA45',
    5: '#33cf4d',
  },
  yellow: {
    0: '#FFE700',
    1: '#FFEF5A',
    2: '#FFF7AE',
    3: '#FFF3D6',
    4: '#FFC700',
    5: '#FFDD00',
  },
  red: {
    0: '#FF6C40',
    1: '#FF8F6D',
    2: '#FFBD98',
    3: '#FFF2D4',
    4: '#FF4E15',
    5: '#FFC9C0',
    6: '#430000',
    7: '#6F2520',
    8: '#F9CBC8',
    9: '#BC2318',
  },
};

const STAKEHOLDER_CHART_COLORS = [
  '#460073',
  '#7500c0',
  '#a100ff',
  '#b455aa',
  '#a055f5',
  '#be82ff',
  '#000000',
  '#96968c',
];

const ICON_COLORS = {
  lightblue: '#1DB8E9',
  blue: '#3280FC',
  lightgreen: '#48CB48',
  orange: '#FF4E15',
  lightViolet: '#FBF8FF',
  darkVioletOpacity: alpha('#272530', 0.61),
  pastelPink: '#FDEEEE',
};

const CHIP_COLORS = {
  medium: {
    backgroundColor: '#B1DEEC',
    color: '#1A586B',
  },
  high: {
    backgroundColor: '#E0D8F8',
    color: '#562CD9',
  },
  primaryRed: {
    backgroundColor: '#FFC9C0',
    color: '#430000',
  },
  primaryBlue: {
    backgroundColor: '#A8DBFF',
    color: '#0044C0',
  },
  primaryYellow: {
    backgroundColor: '#FFD77A80',
    color: '#AD5F00',
  },
  primaryGreen: {
    backgroundColor: '#C0FFC0',
    color: '#007B00',
  },
  default: {
    backgroundColor: '#DCDCDB',
    color: '#4F4B53',
  },
};

const COMMON = {
  common: { black: '#000', white: '#fff' },
  primary: { ...PRIMARY, contrastText: '#fff' },
  secondary: { ...SECONDARY, contrastText: '#fff' },
  info: { ...INFO, contrastText: '#fff' },
  success: { ...SUCCESS, contrastText: GREY[800] },
  warning: { ...WARNING, contrastText: GREY[800] },
  error: { ...ERROR, contrastText: '#fff' },
  grey: GREY,
  gradients: GRADIENTS,
  chart: CHART_COLORS,
  stakeholderChart: STAKEHOLDER_CHART_COLORS,
  divider: GREY[500_24],
  cmp: { ...cmpColors },
  action: {
    hover: GREY[500_8],
    selected: GREY[500_16],
    disabled: GREY[500_80],
    disabledBackground: GREY[500_24],
    focus: '#3280FC',
    focusBackground: '#3280fc0a',
    hoverOpacity: 0.08,
    disabledOpacity: 0.48,
  },
  icon: ICON_COLORS,
  chip: CHIP_COLORS,
};

const palette = {
  light: {
    ...COMMON,
    mode: 'light',
    text: { primary: GREY[800], secondary: GREY[600], disabled: GREY[500] },
    background: { paper: '#fff', default: '#fff', neutral: GREY[200] },
    action: { active: GREY[600], ...COMMON.action },
  },
  dark: {
    ...COMMON,
    mode: 'dark',
    text: { primary: '#fff', secondary: GREY[500], disabled: GREY[600] },
    background: { paper: GREY[800], default: GREY[900], neutral: GREY[500_16] },
    action: { active: GREY[500], ...COMMON.action },
  },
} as const;

export default palette;
