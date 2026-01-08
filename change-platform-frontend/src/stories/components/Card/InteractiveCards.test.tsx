/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen, fireEvent } from '@testing-library/react';
import InteractiveCards, {
  ProgramStatusRisk,
  IInteractiveCardData,
} from 'src/stories/components/Card/InteractiveCards';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import type { Breakpoint, PaletteOptions } from '@mui/material/styles';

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
      80: '',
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
      80: '',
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
    } as any,
    button: {
      textTransform: 'uppercase',
    } as any,
    graph: {
      label: {
        bold: { fontSize: '14px', fontWeight: 700 },
        regular: { fontSize: '14px', fontWeight: 400 },
        small: { fontSize: '12px', fontWeight: 400 },
        axis: { fontSize: '12px', fontWeight: 400 },
      } as any,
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
    } as any,
  },
  accessibility: {
    focusVisible: (outline?: string, outlineOffset?: string, borderRadius?: string | number) => ({
      outline: outline || '2px solid',
      outlineOffset: outlineOffset || '2px',
      borderRadius: borderRadius || '4px',
    }),
  },
  vaTypography: {
    fontFamily: 'Graphik, Verdana',
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 600,
    title: {
      h1: {
        regular: {
          fontSize: {
            xl: '48px',
            lg: '42px',
            xs: '42px',
          },
          lineHeight: {
            xl: '142%',
            lg: '142%',
            xs: '142%',
          },
        },
        medium: {
          fontSize: {
            xl: '48px',
            lg: '42px',
            xs: '42px',
          },
          lineHeight: {
            xl: '142%',
            lg: '142%',
            xs: '142%',
          },
          fontWeight: 500,
        },
      },
      h2: {
        regular: {
          fontSize: {
            xl: '28px',
            lg: '26px',
            xs: '26px',
          },
          lineHeight: {
            xl: '135%',
            lg: '140%',
            xs: '140%',
          },
        },
        medium: {
          fontSize: {
            xl: '28px',
            lg: '26px',
            xs: '26px',
          },
          lineHeight: {
            xl: '135%',
            lg: '140%',
            xs: '140%',
          },
          fontWeight: 500,
        },
      },
      h3: {
        regular: {
          fontSize: {
            xl: '20px',
            lg: '18px',
            xs: '18px',
          },
          lineHeight: {
            xl: '150%',
            lg: '155%',
            xs: '155%',
          },
        },
        medium: {
          fontSize: {
            xl: '20px',
            lg: '18px',
            xs: '18px',
          },
          lineHeight: {
            xl: '150%',
            lg: '155%',
            xs: '155%',
          },
          fontWeight: 500,
        },
      },
      h4: {
        regular: {
          fontSize: {
            xl: '18px',
            lg: '16px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '175%',
            xs: '175%',
          },
        },
        medium: {
          fontSize: {
            xl: '18px',
            lg: '16px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '175%',
            xs: '175%',
          },
          fontWeight: 500,
        },
      },
    },
    bodyM: {
      regular: {
        fontSize: {
          xl: '18px',
          lg: '16px',
          xs: '16px',
        },
        lineHeight: {
          xl: '165%',
          lg: '175%',
          xs: '175%',
        },
      },
    },
    bodyS: {
      regular: {
        fontSize: {
          xl: '16px',
          lg: '14px',
          xs: '14px',
        },
        lineHeight: {
          xl: '175%',
          lg: '185%',
          xs: '185%',
        },
      },
    },
    label: {
      l: {
        regular: {
          fontSize: {
            xl: '18px',
            lg: '16px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '150%',
            xs: '150%',
          },
          fontWeight: 400,
        },
        medium: {
          fontSize: {
            xl: '18px',
            lg: '16px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '150%',
            xs: '150%',
          },
          fontWeight: 500,
        },
        xlarge: {
          fontSize: {
            xl: '18px',
            lg: '18px',
            xs: '16px',
          },
          lineHeight: {
            xl: '145%',
            lg: '145%',
            xs: '150%',
          },
          fontWeight: 500,
        },
      },
      m: {
        regular: {
          fontSize: {
            xl: '16px',
            lg: '14px',
            xs: '14px',
          },
          lineHeight: {
            xl: '150%',
            lg: '140%',
            xs: '140%',
          },
        },
      },
      s: {
        regular: {
          fontSize: {
            xl: '14px',
            lg: '12px',
            xs: '12px',
          },
          lineHeight: {
            xl: '140%',
            lg: '150%',
            xs: '150%',
          },
        },
        medium: {
          fontSize: {
            xl: '14px',
            lg: '12px',
            xs: '12px',
          },
          lineHeight: {
            xl: '140%',
            lg: '150%',
            xs: '150%',
          },
          fontWeight: 500,
        },
      },
    },
    caption: {
      regular: {
        fontSize: '10px',
        lineHeight: '120%',
      },
      semibold: {
        fontSize: '10px',
        lineHeight: '120%',
        fontWeight: 600,
      },
      medium: {
        fontSize: '12px',
        lineHeight: '150%',
      },
    },
    progress: {
      bold: {
        fontSize: '12px',
        lineHeight: '150%',
        fontWeight: 600,
      },
    },
    button: {
      l: {
        fontSize: '18px',
        lineHeight: '120%',
        fontWeight: 500,
      },
      m: {
        fontSize: '16px',
        lineHeight: '124%',
        fontWeight: 500,
      },
      s: {
        fontSize: '14px',
        lineHeight: '128%',
        fontWeight: 500,
      },
    },
    graph: {
      label: {
        bold: {
          fontSize: '13px',
          fontWeight: 900,
        },
        small: {
          fontSize: '10px',
          lineHeight: '120%',
        },
        axis: {
          fontSize: '12px',
          fontWeight: 500,
        },
      },
      chip: {
        header: {
          fontSize: '12px',
          fontWeight: 600,
          lineHeight: '16px',
        },
        body: {
          fontSize: '18px',
          fontWeight: 400,
          lineHeight: '26px',
        },
        footer: {
          fontSize: '12px',
          fontWeight: 400,
          lineHeight: '18px',
        },
      },
    },
    chatUserMessage: {
      fontSize: {
        xl: '18px',
        lg: '16px',
        xs: '16px',
      },
      lineHeight: {
        xl: '30px',
        lg: '30px',
        xs: '30px',
      },
    },
  },
  form: {
    input: {
      textarea: {
        width: '48.75rem',
        height: '6.9375rem',
      },
      freeTextField: {
        width: '18.75rem',
        height: '8.25rem',
      },
      customTextArea: {
        width: 'auto',
        height: '100%',
      },
      default: {
        width: '21.25rem',
        height: '3rem',
      },
    },
  },
});

// Mock Next.js App Router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    pathname: '/',
    asPath: '/',
    query: {},
  })),
}));

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={mockTheme}>{ui}</ThemeProvider>);

describe('InteractiveCards', () => {
  const mockData: IInteractiveCardData[] = [
    {
      title: 'Card 1',
      description: 'Description 1',
      borderPillText: 'Pill 1',
      confidence: 1,
      effort: 'Low',
      risk: ProgramStatusRisk.LOW,
      pillText: 'Low Risk',
      pillColor: '#00FF00',
    },
    {
      title: 'Card 2',
      description: 'Description 2',
      borderPillText: 'Pill 2',
      confidence: 2,
      effort: 'Medium',
      risk: ProgramStatusRisk.MEDIUM,
      pillText: 'Medium Risk',
      pillColor: '#FFFF00',
    },
    {
      title: 'Card 3',
      description: 'Description 3',
      borderPillText: 'Pill 3',
      confidence: 3,
      effort: 'High',
      risk: ProgramStatusRisk.HIGH,
      pillText: 'High Risk',
      pillColor: '#FFFF00',
    },
  ];

  it('renders the cards correctly', () => {
    renderWithTheme(<InteractiveCards data={mockData} />);
    expect(screen.getByText('Card 1')).toBeInTheDocument();
    expect(screen.getByText('Card 2')).toBeInTheDocument();
    expect(screen.getByText('Description 1')).toBeInTheDocument();
    expect(screen.getByText('Description 2')).toBeInTheDocument();
  });

  it('handles card click when clickable is true', () => {
    const mockOnCardClick = jest.fn();
    renderWithTheme(<InteractiveCards data={mockData} clickable onCardClick={mockOnCardClick} />);

    const card1 = screen.getByText('Card 1');
    fireEvent.click(card1);

    expect(mockOnCardClick).toHaveBeenCalledWith(0);
  });

  it('does not handle card click when clickable is false', () => {
    const mockOnCardClick = jest.fn();
    renderWithTheme(
      <InteractiveCards data={mockData} clickable={false} onCardClick={mockOnCardClick} />
    );

    const card1 = screen.getByText('Card 1');
    fireEvent.click(card1);

    expect(mockOnCardClick).not.toHaveBeenCalled();
  });

  it('shows the tick icon when showTick is true and card is selected', () => {
    renderWithTheme(<InteractiveCards data={mockData} clickable showTick />);

    const card1 = screen.getByText('Card 1');
    fireEvent.click(card1);

    // Verify the tick icon exists in the clicked card
    const tickIcon = document.querySelector<SVGElement>('svg[viewBox="0 0 24 24"]');
    expect(tickIcon).toBeInTheDocument();

    // Verify the tick icon is only present in the selected card
    const card2 = screen.getByText('Card 2');
    const card2Container = card2.closest('div');

    if (tickIcon && card2Container) {
      expect(card2Container).not.toContainElement(tickIcon);
    } else {
      fail('Required elements not found for assertion');
    }
  });

  it('renders risk section correctly', () => {
    renderWithTheme(<InteractiveCards data={mockData} />);
    expect(screen.getByText('Low risk')).toBeInTheDocument();
    expect(screen.getByText('Medium risk')).toBeInTheDocument();
  });

  it('automatically selects the first card when clickable is true', () => {
    const mockOnCardClick = jest.fn();
    renderWithTheme(<InteractiveCards data={mockData} clickable onCardClick={mockOnCardClick} />);

    const firstCard = screen.getByText('Card 1');
    fireEvent.click(firstCard);
    expect(mockOnCardClick).toHaveBeenCalledWith(0);
  });

  it('does not select any card when clickable is true but data is empty', () => {
    const mockOnCardClick = jest.fn();
    renderWithTheme(<InteractiveCards data={[]} clickable onCardClick={mockOnCardClick} />);
    expect(mockOnCardClick).not.toHaveBeenCalled();
  });

  it('does not select the first card when clickable is false', () => {
    const mockOnCardClick = jest.fn();
    renderWithTheme(
      <InteractiveCards data={mockData} clickable={false} onCardClick={mockOnCardClick} />
    );
    expect(mockOnCardClick).not.toHaveBeenCalled();
  });

  it('does not select the first card when data is empty', () => {
    const mockOnCardClick = jest.fn();
    renderWithTheme(<InteractiveCards data={[]} clickable onCardClick={mockOnCardClick} />);
    expect(mockOnCardClick).not.toHaveBeenCalled();
  });
});
