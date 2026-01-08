'use client';

import { alpha } from '@mui/material/styles';
import { cmpColors } from './customCMPColorsAndProps';

const BASICS = {
  black: '#000000',
  white: '#FFFFFF',
};

const NEUTRALS = {
  10: '#19181B',
  20: '#313034',
  30: '#4B4950',
  40: '#65626A',
  50: '#7E7C83',
  60: '#98959D',
  70: '#B2B1B4',
  80: '#CCCBCD',
  90: '#E5E5E6',
  95: '#98979B',
  60_8: alpha('#98959D', 0.08),
  60_12: alpha('#98959D', 0.12),
  60_16: alpha('#98959D', 0.16),
  60_24: alpha('#98959D', 0.24),
  60_32: alpha('#98959D', 0.32),
  60_48: alpha('#98959D', 0.48),
  60_56: alpha('#98959D', 0.56),
  60_80: alpha('#98959D', 0.8),
};

const TEXTS = {
  20: '#313034', // Primary
  35: '#58565D', // Secondary
  44: '#707070', // Tertiary, empty
  60: '#98959D', // Disable
};

const BLUE = {
  10: '#001A33',
  20: '#003366',
  30: '#004D99',
  40: '#0066CC',
  50: '#0080FF',
  60: '#3399FF',
  70: '#66B2FF',
  80: '#99CCFF',
  90: '#CCE5FF',
  95: '#E5F2FF',
  96: '#EBF5FF',
};

const GRAPE = {
  10: '#140033',
  20: '#290066',
  30: '#3D0099',
  40: '#5200CC',
  50: '#6600FF',
  60: '#7733FF',
  70: '#8F66FF',
  80: '#AD99FF',
  90: '#D3CCFF',
  95: '#E7E5FF',
};

const PURPLE = {
  10: '#1D0033',
  20: '#3D0066',
  30: '#570099',
  40: '#7A00CC',
  50: '#9000FF',
  60: '#AD33FF',
  70: '#C266FF',
  80: '#D699FF',
  90: '#EBCCFF',
  95: '#F5E5FF',
};

const TEAL = {
  10: '#04252F',
  20: '#074A5F',
  30: '#0B6F8E',
  35: '#126B87',
  40: '#0E94BE',
  50: '#12B8ED',
  60: '#41C7F1',
  70: '#71D5F4',
  80: '#A0E3F8',
  85: '#C0E6F1',
  90: '#D0F1FB',
  95: '#E7F8FD',
};

const SUCCESS = {
  30: '#2B6432',
  40: '#34A643',
  50: '#38C74B',
  70: '#88DD93',
  90: '#CDF1D2',
};

const WARNING = {
  yellow: {
    30: '#7D5C1C',
    40: '#E39D17',
    50: '#FFB11A',
    90: '#FEEBBE',
    95: '#FFF6E5',
  },
  orange: {
    30: '#995200',
    40: '#CC6D00',
    50: '#FF8800',
    90: '#FFE7CC',
    95: '#FFF3E5',
  },
};

const ALERT = {
  30: '#7F1710',
  40: '#BC2318',
  50: '#E3291C',
  70: '#EE7E77',
  80: '#F8CCC9',
  90: '#F9CBC8',
  100: '#6F2520',
};

const SURFACE = {
  97: '#F7F7F7',
  96: '#F5F5F5', // Primary/Hover
  95: '#F2F2F2',
  92: '#EBEBEB', // Hover
  90: '#E6E6E6',
  82: '#D1D1D1', // Dark
};

const STROKES = {
  28: NEUTRALS[20], // Dark
  40: NEUTRALS[40],
  60: NEUTRALS[60], // Bright
  70: NEUTRALS[70], // Table dark
  90: NEUTRALS[90], // Table bright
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

const PRIMARY = {
  main: BLUE[50],
  text: NEUTRALS[20],
};

const SECONDARY = {
  main: GRAPE[60],
};

const RECOMMENDATION = {
  purple: PURPLE[60],
  teal: TEAL[60],
};

const ACCESSIBLE_COLORS = {
  green: SUCCESS[30],
  yellow: WARNING.yellow[30],
  orange: WARNING.orange[30],
  red: ALERT[30],
};

const ICON_COLORS = {
  green: SUCCESS[40],
  yellow: WARNING.yellow[40],
  orange: WARNING.orange[40],
  red: ALERT[40],
};

const CHART_COLORS = {
  green: SUCCESS[50],
  yellow: WARNING.yellow[50],
  orange: WARNING.orange[50],
  red: ALERT[50],
};

const CHIP_COLORS = {
  green: SUCCESS[90],
  yellow: WARNING.yellow[90],
  orange: WARNING.orange[90],
  red: ALERT[90],
};

const BORDER_RADIUS = {
  cardBorderRadius: '32px',
  cardSmallBorderRadius: '16px',
  cardMiddleBorderRadius: '28px',
};

const BLURS = {
  blurEffect: 'blur(4px)',
};

const COMMON = {
  common: { black: BASICS.black, white: BASICS.white },
  primary: { ...PRIMARY, contrastText: BASICS.white },
  secondary: { ...SECONDARY, contrastText: BASICS.white },
  surface: { ...SURFACE },
  info: { ...BLUE, contrastText: BASICS.white },
  success: { ...SUCCESS },
  warning: { ...WARNING },
  alert: { ...ALERT },
  error: { ...ALERT },
  neutrals: { ...NEUTRALS },
  texts: { ...TEXTS },
  blue: { ...BLUE },
  grape: { ...GRAPE },
  purple: { ...PURPLE },
  teal: { ...TEAL },
  grey: NEUTRALS,
  chart: CHART_COLORS,
  stakeholderChart: STAKEHOLDER_CHART_COLORS,
  divider: NEUTRALS[60],
  borderRadius: { ...BORDER_RADIUS },
  blur: { ...BLURS },
  cmp: { ...cmpColors },
  action: {
    hover: SURFACE[92],
    focus: BLUE[60],
    focusBackground: BLUE[60],
    hoverOpacity: 0.08,
    disabledOpacity: 0.48,
  },
  recommendation: RECOMMENDATION,
  accessible: ACCESSIBLE_COLORS,
  icon: ICON_COLORS,
  chip: CHIP_COLORS,
  stroke: STROKES,
};

const newPalette = {
  light: {
    ...COMMON,
    mode: 'light',
    text: { primary: NEUTRALS[20], secondary: NEUTRALS[40], disabled: NEUTRALS[60] },
    background: { paper: '#fff', default: '#fff', neutral: NEUTRALS[90] },
    action: { active: NEUTRALS[40], ...COMMON.action },
  },
  dark: {
    ...COMMON,
    mode: 'dark',
    text: { primary: '#fff', secondary: NEUTRALS[90], disabled: NEUTRALS[40] },
    background: { paper: NEUTRALS[20], default: NEUTRALS[10], neutral: NEUTRALS[90] },
    action: { active: NEUTRALS[90], ...COMMON.action },
  },
} as const;

declare module '@mui/material/styles' {
  interface Theme {
    newPalette: typeof COMMON;
  }

  interface ThemeOptions {
    newPalette: typeof COMMON;
  }
}

export default newPalette;
