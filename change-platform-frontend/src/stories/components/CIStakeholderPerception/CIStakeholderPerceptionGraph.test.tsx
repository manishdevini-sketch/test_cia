import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CIStakeholderPerceptionGraph } from './CIStakeholderPerceptionGraph';
import type { Breakpoint, PaletteOptions } from '@mui/material/styles';

jest.mock('apexcharts', () => ({
  exec: jest.fn(),
}));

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

// Mock ReactApexChart component
jest.mock('src/components/chart', () => ({
  __esModule: true,
  default: ({ type, width, series, options, height }) => (
    <div data-testid="mock-chart">
      <div>Chart Type: {type}</div>
      <div>Width: {typeof width === 'number' ? width : 'responsive'}</div>
      <div>Height: {height}</div>
      <div>Series Count: {series.length}</div>
    </div>
  ),
  BaseOptionChart: () => ({}),
}));

describe('CIStakeholderPerceptionGraph', () => {
  const theme = createTheme({
    // newTypography: {
    //   graph: {
    //     label: {
    //       axis: { s: { fontSize: '12px' } },
    //       bold: { fontWeight: 700 },
    //       regular: { fontSize: '14px' },
    //     },
    //   },
    //   label: {
    //     regular: {
    //       s: { fontSize: '14px' },
    //       m: { fontSize: '16px' },
    //     },
    //     semibold: {
    //       m: { fontSize: '16px', fontWeight: 600 },
    //     },
    //   },
    // },
    // newPalette: {
    //   surface: { 82: '#f5f5f5' },
    //   texts: { 20: '#333333' },
    //   teal: { 50: '#00bfa5' },
    //   grape: { 60: '#9c27b0', 90: '#4a0072' },
    //   blue: { 40: '#2196f3', 50: '#1976d2' },
    //   grey: { 20: '#f5f5f5', 30: '#e0e0e0', 40: '#bdbdbd', 50: '#9e9e9e' },
    //   neutrals: { 50: '#757575', 60: '#616161', 70: '#424242', 80: '#212121' },
    //   common: {
    //     white: '#ffffff',
    //   },
    // },

    // accessibility: {
    //   focusVisible: () => ({ outline: '2px solid #000' }),
    // },
    // spacing: (factor: number) => `${factor * 8}px`,
    // breakpoints: {
    //   up: jest.fn().mockImplementation((breakpoint: Breakpoint) => {
    //     return breakpoint === 'xl' ? '(min-width:1200px)' : '(min-width:600px)';
    //   }),
    // },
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
      chart: {
        yellow: ['#FFEB3B'],
        blue: ['#2196F3'],
        violet: ['#9C27B0'],
        green: ['#4CAF50'],
        red: ['#F44336'],
      },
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
          axis: {
            s: { fontSize: '12px' },
            m: { fontSize: '14px' },
            l: { fontSize: '16px' },
          },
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
  } as any);

  const defaultProps = {
    title: 'Stakeholder Perception',
    subheader: 'By Change Impact',
    chartData: {
      labels: [
        'Group 1',
        'Group 2',
        'Group 3',
        'Group 4',
        'Group 5',
        'Group 6',
        'Group 7',
        'Group 8',
        'Group 9',
      ],
      series: [
        {
          name: 'Positive',
          data: [40, 55, 65, 70, 45, 60, 70, 65, 75],
        },
        {
          name: 'Neutral',
          data: [30, 25, 20, 15, 35, 25, 20, 25, 15],
        },
        {
          name: 'Negative',
          data: [30, 20, 15, 15, 20, 15, 10, 10, 10],
        },
      ],
    },
    showNoData: false,
    activefilterIndex: 0,
    filters: ['Filter 1', 'Filter 2', 'Filter 3'],
    onFilterChange: jest.fn(),
  };

  const renderComponent = (props = {}) => {
    return render(
      <ThemeProvider theme={theme}>
        <CIStakeholderPerceptionGraph {...defaultProps} {...props} />
      </ThemeProvider>
    );
  };

  it('renders the component with title and subheader', () => {
    renderComponent();

    expect(screen.getByText('Stakeholder Perception')).toBeInTheDocument();
    expect(screen.getByText('By Change Impact')).toBeInTheDocument();
  });

  it('renders the chart when data is provided', () => {
    renderComponent();

    expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
  });

  it('renders filter options when provided', () => {
    renderComponent();

    expect(screen.getByText('View by:')).toBeInTheDocument();
    expect(screen.getByText('Filter 1')).toBeInTheDocument();
    expect(screen.getByText('Filter 2')).toBeInTheDocument();
    expect(screen.getByText('Filter 3')).toBeInTheDocument();
  });

  it('handles filter change', () => {
    const onFilterChange = jest.fn();
    renderComponent({ onFilterChange });

    const filterButton = screen.getByText('Filter 2');
    fireEvent.click(filterButton);

    expect(onFilterChange).toHaveBeenCalledWith(1);
  });

  it('handles NaN values in data by converting them to 0', () => {
    renderComponent({
      chartData: {
        labels: ['Group 1', 'Group 2'],
        series: [
          {
            name: 'Positive',
            data: [40, NaN],
          },
        ],
      },
    });

    expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
  });

  it('renders correctly without filters', () => {
    renderComponent({ filters: undefined });

    expect(screen.queryByText('View by:')).not.toBeInTheDocument();
  });
});
