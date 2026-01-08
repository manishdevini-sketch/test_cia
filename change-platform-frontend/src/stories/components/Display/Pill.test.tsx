// Jest test for Pill component
import { render, screen, waitFor } from '@testing-library/react';
import Pill, { IPill } from 'src/stories/components/Display/Pill';
import { ThemeProvider, createTheme, Breakpoint, PaletteOptions } from '@mui/material/styles';
import { useMediaQuery } from '@mui/material';
import { ICMPColors } from 'src/theme/customCMPColorsAndProps';

declare module '@mui/material/styles' {
  interface Palette {
    cmp: ICMPColors;
  }
}

interface TitleOptions {
  fontSize?: string;
  fontWeight?: number;
}

interface FaqOptions {
  question: { fontSize: string; fontWeight: number };
  answer: { fontSize: string; fontWeight: number };
}

interface ExtendedTitleOptions extends TitleOptions {
  fontSize?: string;
  h1: { fontSize: string; fontWeight: number };
  h2: { fontSize: string; fontWeight: number };
  h3: { fontSize: string; fontWeight: number };
  h4: { fontSize: string; fontWeight: number };
  h5: { fontSize: string; fontWeight: number };
}

interface ButtonOptions {
  textTransform?: string;
}

interface ExtendedButtonOptions extends ButtonOptions {
  l: { fontSize: string };
  m: { fontSize: string };
  s: { fontSize: string };
}

interface ExtendedAxisOptions extends GainOptions {
  bold: { fontSize: string; fontWeight: number };
  regular: { fontSize: string; fontWeight: number };
  small: { fontSize: string; fontWeight: number };
  axis: {
    fontSize: string;
    fontWeight: number;
    s: { fontSize: string; fontWeight: number };
    m: { fontSize: string; fontWeight: number };
  };
}

// Mock useMediaQuery
jest.mock('@mui/material/useMediaQuery', () => jest.fn(() => false));

// Complete theme mock
const mockTheme = createTheme({
  newPalette: {
    grey: {
      50: '#ECECED',
      10: '',
      20: '',
      30: '',
      40: '',
      60: '',
      70: '',
      80: '',
      90: '',
      95: '',
      608: '',
      6012: '',
      6016: '',
      6024: '',
      6032: '',
      6048: '',
      6056: '',
      6080: '',
    },
    alert: {
      30: '#ff0000',
      90: '#ffcccc',
      100: '#cc0000',
      40: '',
      50: '',
      70: '',
    },
    teal: {
      30: '#008080',
      85: '#006666',
      90: '#004d4d',
      10: '',
      20: '',
      35: '',
      40: '',
      50: '',
      60: '',
      70: '',
      80: '',
      95: '',
    },
    purple: {
      30: '#800080',
      90: '#e6cce6',
      10: '',
      20: '',
      40: '',
      50: '',
      60: '',
      70: '',
      80: '',
      95: '',
    },
    grape: {
      30: '#4b0082',
      40: '#5a0092',
      80: '#320052',
      90: '#190029',
      95: '#0d0014',
      10: '',
      20: '',
      50: '',
      60: '',
      70: '',
    },
    success: {
      30: '#00ff00',
      90: '#ccffcc',
      40: '',
      50: '',
      70: '',
    },
    warning: {
      yellow: {
        30: '#FFE700',
        40: '#FFEF5A',
        50: '#FFF7AE',
        90: '#FFF3D6',
        95: '#FFC700',
      },
      orange: {
        30: '#FF4E15',
        40: '',
        50: '',
        90: '',
        95: '',
      },
    },
    blue: {
      30: '#0000ff',
      90: '#ccccff',
      10: '',
      20: '',
      40: '',
      50: '',
      60: '',
      70: '',
      80: '',
      95: '',
      96: '',
    },
    common: {
      white: '#fff',
      black: '',
    },
    primary: {
      main: '#1976d2',
      contrastText: '#fff',
      text: '',
    },
    secondary: { main: '#dc004e', contrastText: '#fff' },
    info: {
      contrastText: '#fff',
      10: '',
      20: '',
      30: '',
      40: '',
      50: '',
      60: '',
      70: '',
      80: '',
      90: '',
      95: '',
      96: '',
    },
    error: {
      30: '#ff0000',
      40: '#ff3333',
      50: '#ff6666',
      70: '#ff9999',
      90: '#ffcccc',
      100: '#ff0000',
    },
    neutrals: {
      10: '',
      20: '',
      30: '',
      40: '',
      50: '',
      60: '',
      70: '',
      80: '',
      90: '',
      95: '',
      608: '',
      6012: '',
      6016: '',
      6024: '',
      6032: '',
      6048: '',
      6056: '',
      6080: '',
    },
    texts: { 20: '', 35: '', 44: '', 60: '' },
    chart: {
      green: '#00ff00',
      yellow: '#ffff00',
      orange: '#ffa500',
      red: '#ff0000',
    },
    stakeholderChart: [],
    divider: '',
    borderRadius: {
      cardBorderRadius: '4px',
      cardSmallBorderRadius: '2px',
      cardMiddleBorderRadius: '3px',
    },
    blur: { blurEffect: '' },
    cmp: {
      axisFontColor: '',
      black: '',
      darkFooter: '',
      blackText: '',
      brown: '',
      chartBackgroundColor: '',
      chartScrollThumbColor: '',
      green: {},
      lightGrey: '',
      primaryPurple: {},
      greyShades: {},
      darkGrey: '',
      grey: '',
      grey10: '',
      blue: '',
      blue10: '',
      teal: {},
      teal50: '',
      redOrange: '',
      iconRed: '',
      divider: '',
      lightDivider: '',
      primaryNeutral90: '',
      cardBorderRadius: '',
      cardSmallBorderRadius: '',
      cardMiddleBorderRadius: '',
      cardGrey: '',
      cardGrey100: '',
      cardBlack: '',
      secondaryGrape30: '',
      secondaryGrape40: '',
      secondaryGrape80: '',
      secondaryGrape90: '',
      secondaryBlue20: '',
      secondaryBlue80: '',
      strokeLow: '',
      surfaceStrokeLow: '',
      iconDarkGrey: '',
      blurEffect: '',
      bodyRegular: '',
      statelayersoldSuccessDefault: '',
      statelayersoldWarningDefault: '',
      corePurple: '',
      surfaceSurfaceHighest: '',
      pillBlue: '',
      primaryBlue: '',
      primaryGreen: '',
      primaryRed: '',
      primaryGray: '',
      primaryLightBlue: '',
      secondaryGrape120: '',
      hoverGrey: '',
      hoverBlue: '',
      borderBlue: '',
      radioBlue: '',
      grape30: '',
      grape40: '',
      grape50: '',
      grape60: '',
      grape70: '',
      grape90: '',
      grape100: '',
      gutter: '',
      videoSliderGrey: '',
      sliderLightBlue: '',
      sliderOrange: '',
      metricsTextGrey: '',
      dividerColor: '',
      text20Primary: '',
      text35Medium: '',
      lightBlue: {},
      primary50: '',
      stroke60Bright: '',
      surface97: '',
      tooltipTitleColor: '',
      singleFilterDropdownCheckboxColor: '',
      itemHoverColor: '',
      itemSelectedColor: '',
      searchFieldFocusedColor: '',
      secondary60: '',
      notificationsGreen40: '',
      pink: '',
      lightYellow: '',
    },
    action: {
      hover: '#ECECED',
      focus: '#1976d2',
      focusBackground: '#1976d2',
      hoverOpacity: 0.08,
      disabledOpacity: 0.48,
    },
    recommendation: { purple: '', teal: '' },
    accessible: {
      green: '#00ff00',
      yellow: '#ffff00',
      orange: '#ffa500',
      red: '#ff0000',
    },
    icon: {
      green: '#00ff00',
      yellow: '#ffff00',
      orange: '#ffa500',
      red: '#ff0000',
    },
    chip: {
      green: '#00ff00',
      yellow: '#ffff00',
      orange: '#ffa500',
      red: '#ff0000',
    },
    stroke: {
      28: '',
      40: '',
      60: '',
      70: '',
      90: '',
    },
    surface: {
      97: '',
      96: '',
      95: '',
      92: '',
      90: '',
      82: '',
    },
  },
  palette: {
    cmp: {
      teal: { 400: '#00b3b3' },
    },
  } as unknown as PaletteOptions,
  spacing: (factor: number) => `${0.25 * factor}rem`,
  breakpoints: {
    values: { xs: 0, sm: 600, md: 960, lg: 1280, xl: 1920 },
    between: (start: number | Breakpoint, end: number | Breakpoint) =>
      `@media (min-width:${start}px) and (max-width:${end}px)`,
  },
  newTypography: {
    label: {
      medium: {
        s: { fontSize: '14px' },
        xl: { fontSize: '16px' },
        m: { fontSize: '12px' },
        l: { fontSize: '14px' },
      },
      regular: { s: { fontSize: '12px' }, l: { fontSize: '14px' }, m: { fontSize: '13px' } },
      semibold: {
        m: { fontSize: '14px' },
        s: { fontSize: '14px' },
      },
      divider: {
        m: { fontSize: '14px' },
      },
    },
    caption: {
      semibold: {
        fontWeight: 600,
        fontSize: '12px',
      },
      regular: { fontSize: '12px', fontWeight: 400 },
      medium: { fontSize: '12px', fontWeight: 500 },
    },
    fontFamily: '',
    fontFamilySecondary: '',
    fontWeightRegular: 0,
    fontWeightMedium: 0,
    fontWeightBold: 0,
    body: {
      regular: {
        s: { fontSize: '12px' },
        xs: { fontSize: '12px' },
        l: { fontSize: '14px' },
        m: { fontSize: '13px' },
      },
    },
    title: {
      fontSize: '16px',
      fontWeight: 500,
      h1: { fontSize: '32px', fontWeight: 700 },
      h2: { fontSize: '28px', fontWeight: 700 },
      h3: { fontSize: '24px', fontWeight: 700 },
      h4: { fontSize: '20px', fontWeight: 700 },
      h5: { fontSize: '16px', fontWeight: 700 },
    } as ExtendedTitleOptions,
    button: {
      textTransform: 'uppercase',
    } as ExtendedButtonOptions,
    graph: {
      label: {
        bold: { fontSize: '14px', fontWeight: 700 },
        regular: { fontSize: '14px', fontWeight: 400 },
        small: { fontSize: '12px', fontWeight: 400 },
        axis: { fontSize: '12px', fontWeight: 400 },
      } as ExtendedAxisOptions,
      chip: {
        header: { fontSize: '14px', fontWeight: 400 },
        body: { fontSize: '14px', fontWeight: 400 },
        footer: { fontSize: '14px', fontWeight: 400 },
      },
    },
    progress: {
      bold: { fontSize: '14px', fontWeight: 700 },
    },
    faq: {
      question: { fontSize: '18px', fontWeight: 700 },
      answer: { fontSize: '16px', fontWeight: 400 },
    } as FaqOptions,
  },
  accessibility: {},
});
// Mock components
jest.mock('src/stories/components/Iconify', () => ({
  Iconify: ({ icon }: { icon: string }) => <span data-testid="icon">{icon}</span>,
}));

jest.mock('@/stories/components/Tooltip', () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => children,
}));

describe('Pill Component', () => {
  beforeAll(() => {
    (useMediaQuery as jest.Mock).mockImplementation(() => false);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });
  const renderPill = (props: Partial<IPill> = {}) =>
    render(
      <ThemeProvider theme={mockTheme}>
        <Pill label={props.label || 'Test'} {...props} />
      </ThemeProvider>
    );

  // Update default  assertions in all test cases
  test('renders basic pill with default props', async () => {
    renderPill();
    const chipLabel = await screen.findByText('Test'); // Finds the text
    const chip = chipLabel.closest('.MuiChip-root'); // Gets the parent container

    expect(chip).toBeInTheDocument();
    await waitFor(() => {
      expect(chip).toHaveClass('MuiChip-root', 'MuiChip-filled', 'MuiChip-colorDefault');
    });
  });

  // Update logo assertions in all test cases
  test('truncates long labels with tooltip', () => {
    const longLabel = 'This is a very long label that should be truncated';
    renderPill({ label: longLabel });
    const chip = screen.getByText(longLabel);
    expect(chip).toHaveStyle('white-space: nowrap');
    expect(chip).toHaveStyle('text-overflow: ellipsis');
  });

  // Update color assertions in all test cases
  test('shows icons when provided', () => {
    renderPill({ startIcon: 'start-icon', endIcon: 'end-icon' });
    const icons = screen.getAllByTestId('icon');
    expect(icons).toHaveLength(2);
    expect(icons[0]).toHaveTextContent('start-icon');
    expect(icons[1]).toHaveTextContent('end-icon');
  });

  // medium size test case added here to cover the switch case
  test('renders basic pill with default props', async () => {
    renderPill({ size: 'medium' });
    const chipLabel = await screen.findByText('Test'); // Finds the text
    const chip = chipLabel.closest('.MuiChip-root'); // Gets the parent container

    expect(chip).toBeInTheDocument();
    await waitFor(() => {
      expect(chip).toHaveClass('MuiChip-root', 'MuiChip-filled', 'MuiChip-colorDefault');
    });
  });

  // small size test case added here to cover the switch case
  test('renders basic pill with default props', async () => {
    renderPill({ size: 'small' });
    const chipLabel = await screen.findByText('Test'); // Finds the text
    const chip = chipLabel.closest('.MuiChip-root'); // Gets the parent container

    expect(chip).toBeInTheDocument();
    await waitFor(() => {
      expect(chip).toHaveClass('MuiChip-root', 'MuiChip-filled', 'MuiChip-colorDefault');
    });
  });

  test('applies correct styles for SIZES.MEDIUM', () => {
    renderPill({ label: 'medium' });
    const chip = screen.getByText('medium').closest('.MuiChip-root');
    expect(chip).toHaveStyle({ backgroundColor: '#004d4d', color: '#008080' });
  });
  test('applies correct styles for Sentiment.TBD', () => {
    renderPill({ label: 'tbd' });
    const chip = screen.getByText('tbd').closest('.MuiChip-root');
    expect(chip).toHaveStyle({ backgroundColor: '#320052', color: '#4b0082' });
  });

  test('applies correct styles for Sentiment.NEGATIVE', () => {
    renderPill({ label: 'negative' });
    const chip = screen.getByText('negative').closest('.MuiChip-root');
    expect(chip).toHaveStyle({ backgroundColor: '#ffcccc', color: '#cc0000' });
  });

  test('applies correct styles for Sentiment.NEUTRAL', () => {
    renderPill({ label: 'neutral' });
    const chip = screen.getByText('neutral').closest('.MuiChip-root');
    expect(chip).toHaveStyle({ backgroundColor: '#006666', color: '#008080' });
  });

  test('applies correct styles for Sentiment.POSITIVE', () => {
    renderPill({ label: 'positive' });
    const chip = screen.getByText('positive').closest('.MuiChip-root');
    expect(chip).toHaveStyle({ backgroundColor: '#0d0014', color: '#5a0092' });
  });
});
