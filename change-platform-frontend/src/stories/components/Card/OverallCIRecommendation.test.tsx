import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import OverallCIRecommendation from '@/stories/components/Card/OverallCIRecommendations';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { LevelType } from 'src/@types/global';

jest.mock('src/routes/paths', () => ({
  PATH_PAGE: {
    cmpMyPrograms: '/programs',
    cmpMyProjects: '/projects',
    cmpCommunications: '/communications',
  },
}));

// ✅ Mock Iconify and OutlinedButton
jest.mock('src/stories/components/Iconify', () => ({
  Iconify: (props: any) => <div data-testid="iconify" {...props} />,
}));
jest.mock('src/stories/components/Button', () => ({
  OutlinedButton: ({ children, link, ...rest }: any) => (
    <button type="button" data-testid="outlined-button" data-link={link} {...rest}>
      {children}
    </button>
  ),
}));
const mockTheme = createTheme({
  newTypography: {
    body: {
      regular: {
        m: {
          lineHeight: '1.5',
          fontSize: '16px', // Set a default font size for 'm'
        },
        l: {
          lineHeight: '1.5',
          fontSize: '18px', // Set a default font size for 'l'
        },
        s: {
          lineHeight: '1.5',
          fontSize: '14px', // Set a default font size for 's'
        },
        xs: {
          lineHeight: '1.5',
          fontSize: '12px', // Set a default font size for 'xs'
        },
      },
    },
    fontFamily: 'Arial, sans-serif', // Default font family
    fontFamilySecondary: 'Helvetica, sans-serif', // Secondary font family
    fontWeightRegular: 400, // Regular font weight
    fontWeightMedium: 500, // Medium font weight
    fontWeightBold: 700, // Bold font weight
    title: {
      h1: {
        fontSize: '32px',
        fontWeight: 700,
        lineHeight: '1.2',
      },
      h2: {
        fontSize: '28px',
        fontWeight: 700,
        lineHeight: '1.3',
      },
      h3: {
        fontSize: '24px',
        fontWeight: 700,
        lineHeight: '1.4',
      },
      h4: {
        fontSize: '20px',
        fontWeight: 700,
        lineHeight: '1.5',
      },
      h5: {
        fontSize: '18px',
        fontWeight: 700,
        lineHeight: '1.6',
      },
    },
    label: {
      regular: {
        l: {
          fontSize: '18px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        m: {
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        s: {
          fontSize: '14px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
      },
      medium: {
        l: {
          fontSize: '18px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        m: {
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        s: {
          fontSize: '14px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        xl: {
          fontSize: '14px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
      },
      semibold: {
        m: {
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
        s: {
          fontSize: '14px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
      },
      divider: {
        m: {
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.75',
        },
      },
    },
    caption: {
      regular: {
        fontSize: '12px',
        fontWeight: 400,
        lineHeight: '1.5',
      },
      semibold: {
        fontSize: '12px',
        fontWeight: 600,
        lineHeight: '1.5',
      },
      medium: {
        fontSize: '12px',
        fontWeight: 500,
        lineHeight: '1.5',
      },
    },
    button: {
      l: {
        fontSize: '18px',
        fontWeight: 500,
        lineHeight: '1.75',
      },
      m: {
        fontSize: '16px',
        fontWeight: 500,
        lineHeight: '1.75',
      },
      s: {
        fontSize: '14px',
        fontWeight: 500,
        lineHeight: '1.75',
      },
    },
    graph: {
      label: {
        bold: {
          fontSize: '14px',
          fontWeight: 700,
          lineHeight: '1.5',
        },
        regular: {
          fontSize: '14px',
          fontWeight: 400,
          lineHeight: '1.5',
        },
        small: {
          fontSize: '12px',
          fontWeight: 400,
          lineHeight: '1.5',
        },
        axis: {
          m: {
            fontSize: '16px',
            fontWeight: 500,
            lineHeight: '1.75',
          },
          s: {
            fontSize: '14px',
            fontWeight: 500,
            lineHeight: '1.75',
          },
        },
      },
      chip: {
        header: {
          fontSize: '16px',
          fontWeight: 700,
          lineHeight: '1.5',
        },
        body: {
          fontSize: '14px',
          fontWeight: 400,
          lineHeight: '1.5',
        },
        footer: {
          fontSize: '12px',
          fontWeight: 400,
          lineHeight: '1.5',
        },
      },
    },
    progress: {
      bold: {
        fontSize: '16px',
        fontWeight: 700,
        lineHeight: '1.5',
      },
    },
    faq: {
      answer: {
        fontSize: '16px',
        fontWeight: 400,
        lineHeight: '1.75',
      },
    },
  },
  newPalette: {
    common: {
      black: '#000000',
      white: '#FFFFFF',
    },
    primary: {
      main: '#0080FF',
      text: '#313034',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#7733FF',
      contrastText: '#FFFFFF',
    },
    surface: {
      '82': '#D1D1D1',
      '90': '#E6E6E6',
      '92': '#EBEBEB',
      '95': '#F2F2F2',
      '96': '#F5F5F5',
      '97': '#F7F7F7',
    },
    info: {
      '10': '#001A33',
      '20': '#003366',
      '30': '#004D99',
      '40': '#0066CC',
      '50': '#0080FF',
      '60': '#3399FF',
      '70': '#66B2FF',
      '80': '#99CCFF',
      '90': '#CCE5FF',
      '95': '#E5F2FF',
      '96': '#EBF5FF',
      contrastText: '#FFFFFF',
    },
    success: {
      '30': '#2B6432',
      '40': '#34A643',
      '50': '#38C74B',
      '70': '#88DD93',
      '90': '#CDF1D2',
    },
    warning: {
      yellow: {
        '30': '#7D5C1C',
        '40': '#E39D17',
        '50': '#FFB11A',
        '90': '#FEEBBE',
        '95': '#FFF6E5',
      },
      orange: {
        '30': '#995200',
        '40': '#CC6D00',
        '50': '#FF8800',
        '90': '#FFE7CC',
        '95': '#FFF3E5',
      },
    },
    alert: {
      '30': '#7F1710',
      '40': '#BC2318',
      '50': '#E3291C',
      '70': '#EE7E77',
      '90': '#F9CBC8',
      '100': '#6F2520',
    },
    error: {
      '30': '#7F1710',
      '40': '#BC2318',
      '50': '#E3291C',
      '70': '#EE7E77',
      '90': '#F9CBC8',
      '100': '#6F2520',
    },
    neutrals: {
      '10': '#19181B',
      '20': '#313034',
      '30': '#4B4950',
      '40': '#65626A',
      '50': '#7E7C83',
      '60': '#98959D',
      '70': '#B2B1B4',
      '80': '#CCCBCD',
      '90': '#E5E5E6',
      '95': '#98979B',
      '608': 'rgba(152, 149, 157, 0.08)',
      '6012': 'rgba(152, 149, 157, 0.12)',
      '6016': 'rgba(152, 149, 157, 0.16)',
      '6024': 'rgba(152, 149, 157, 0.24)',
      '6032': 'rgba(152, 149, 157, 0.32)',
      '6048': 'rgba(152, 149, 157, 0.48)',
      '6056': 'rgba(152, 149, 157, 0.56)',
      '6080': 'rgba(152, 149, 157, 0.8)',
    },
    texts: {
      '20': '#313034',
      '35': '#58565D',
      '44': '#707070',
      '60': '#98959D',
    },
    blue: {
      '10': '#001A33',
      '20': '#003366',
      '30': '#004D99',
      '40': '#0066CC',
      '50': '#0080FF',
      '60': '#3399FF',
      '70': '#66B2FF',
      '80': '#99CCFF',
      '90': '#CCE5FF',
      '95': '#E5F2FF',
      '96': '#EBF5FF',
    },
    grape: {
      '10': '#140033',
      '20': '#290066',
      '30': '#3D0099',
      '40': '#5200CC',
      '50': '#6600FF',
      '60': '#7733FF',
      '70': '#8F66FF',
      '80': '#AD99FF',
      '90': '#D3CCFF',
      '95': '#E7E5FF',
    },
    purple: {
      '10': '#1D0033',
      '20': '#3D0066',
      '30': '#570099',
      '40': '#7A00CC',
      '50': '#9000FF',
      '60': '#AD33FF',
      '70': '#C266FF',
      '80': '#D699FF',
      '90': '#EBCCFF',
      '95': '#F5E5FF',
    },
    teal: {
      '10': '#04252F',
      '20': '#074A5F',
      '30': '#0B6F8E',
      '35': '#126B87',
      '40': '#0E94BE',
      '50': '#12B8ED',
      '60': '#41C7F1',
      '70': '#71D5F4',
      '80': '#A0E3F8',
      '85': '#C0E6F1',
      '90': '#D0F1FB',
      '95': '#E7F8FD',
    },
    grey: {
      '10': '#19181B',
      '20': '#313034',
      '30': '#4B4950',
      '40': '#65626A',
      '50': '#7E7C83',
      '60': '#98959D',
      '70': '#B2B1B4',
      '80': '#CCCBCD',
      '90': '#E5E5E6',
      '95': '#98979B',
      '608': 'rgba(152, 149, 157, 0.08)',
      '6012': 'rgba(152, 149, 157, 0.12)',
      '6016': 'rgba(152, 149, 157, 0.16)',
      '6024': 'rgba(152, 149, 157, 0.24)',
      '6032': 'rgba(152, 149, 157, 0.32)',
      '6048': 'rgba(152, 149, 157, 0.48)',
      '6056': 'rgba(152, 149, 157, 0.56)',
      '6080': 'rgba(152, 149, 157, 0.8)',
    },
    chart: {
      green: '#38C74B',
      yellow: '#FFB11A',
      orange: '#FF8800',
      red: '#E3291C',
    },
    stakeholderChart: [
      '#460073',
      '#7500c0',
      '#a100ff',
      '#b455aa',
      '#a055f5',
      '#be82ff',
      '#000000',
      '#96968c',
    ],
    divider: '#98959D',
    borderRadius: {
      cardBorderRadius: '32px',
      cardSmallBorderRadius: '16px',
      cardMiddleBorderRadius: '28px',
    },
    blur: {
      blurEffect: 'blur(4px)',
    },
    cmp: {
      black: '#3B3944',
      darkFooter: '#03000F',
      blackText: '#4F4B53',
      brown: '#75561A',
      green: {
        '100': '#CDF1D2',
        '200': '#2B6432',
      },
      lightGrey: '#fafafa',
      darkGrey: '#4F4B53',
      grey: '#4F4B53',
      grey10: '#4B4950',
      blue: '#3280fc',
      blue10: '#126B87',
      teal: {
        '100': '#DAEFF6',
        '200': '#C0E6F1',
        '300': '#0B6F8E',
        '400': '#B8EAFA',
      },
      teal50: '#1FB2E0',
      redOrange: '#EB5757',
      divider: '#CCCBCE',
      lightDivider: '#CCCBCEA6',
      primaryNeutral90: '#DCDCDB',
      greyShades: {
        '200': '#F2F2F2',
        '300': '#bfbfbf',
        '400': '#d8d8d8',
        '500': '#65626A',
      },
      lightBlue: {
        '100': '#0080FF',
        '200': '#CCE5FF',
        '300': '#E5F2FF',
        '400': '#B1DEEC',
        '500': '#1A586B',
        '600': '#C0E6F1',
      },
      cardBorderRadius: '32px',
      cardSmallBorderRadius: '16px',
      cardMiddleBorderRadius: '28px',
      cardGrey: '#EFEEED',
      cardGrey100: '#F6F5F1',
      cardBlack: '#2E2E2E',
      pillBlue: '#004D99',
      iconRed: '#E3291C',
      primaryBlue: '#3280FC',
      primaryGreen: '#1F687F',
      primaryRed: '#B10B02',
      primaryGray: '#DCDBDD',
      primaryLightBlue: '#EBF5FF',
      secondaryGrape30: '#4320B0',
      secondaryGrape40: '#562CD9',
      secondaryGrape80: '#E0D8F8',
      secondaryGrape90: '#F1EEFC',
      secondaryBlue20: '#0044C0',
      secondaryBlue80: '#A8DBFF',
      secondaryGrape120: '#7857E0',
      strokeLow: '#B3B2B5',
      surfaceStrokeLow: '#B3B2B5',
      iconDarkGrey: '#505050',
      blurEffect: 'blur(4px)',
      bodyRegular: '#9F9BA3',
      statelayersoldSuccessDefault: '#2A7215',
      statelayersoldWarningDefault: '#AD5F00',
      corePurple: '#A100FF',
      hoverGrey: '#E5E5E5',
      hoverBlue: '#3280FC',
      borderBlue: '#EBF5FF',
      radioBlue: '#0041F0',
      grape30: '#3D0099',
      grape40: '#5200CC',
      grape50: '#6600FF',
      grape60: '#7733FF',
      grape70: '#8F66FF',
      grape90: '#D3CCFF',
      grape100: '#5C0099',
      axisFontColor: '#919eab',
      chartBackgroundColor: '#FAFAFA',
      chartScrollThumbColor: '#DCDCDB',
      surfaceSurfaceHighest: '#EEEDEB',
      gutter: '#303030',
      videoSliderGrey: '#D2D4CE',
      sliderLightBlue: '#478DF6',
      sliderOrange: '#FF7426',
      metricsTextGrey: '#313034',
      dividerColor: '#DBDBDB',
      text20Primary: '#313034',
      text35Medium: '#58565D',
      primary50: '#0080FF',
      stroke60Bright: '#98979B',
      surface97: '#F7F7F7',
      tooltipTitleColor: '#58565D',
      singleFilterDropdownCheckboxColor: '#98979B',
      itemHoverColor: '#d7d7d7',
      itemSelectedColor: '#EBEBEB',
      searchFieldFocusedColor: '#0080FF',
      secondary60: '#8533FF',
      notificationsGreen40: '#34A643',
      pink: '#EBCCFF',
      lightYellow: '#FEEBBE',
      primaryPurple: {
        '100': '#D3CCFF',
        '200': '#3D0099',
        '300': '#EBCCFF',
        '400': '#5C0099',
      },
    },
    action: {
      hover: '#EBEBEB',
      focus: '#3399FF',
      focusBackground: '#3399FF',
      hoverOpacity: 0.08,
      disabledOpacity: 0.48,
    },
    recommendation: {
      purple: '#AD33FF',
      teal: '#41C7F1',
    },
    accessible: {
      green: '#2B6432',
      yellow: '#7D5C1C',
      orange: '#995200',
      red: '#7F1710',
    },
    icon: {
      green: '#34A643',
      yellow: '#E39D17',
      orange: '#CC6D00',
      red: '#BC2318',
    },
    chip: {
      green: '#CDF1D2',
      yellow: '#FEEBBE',
      orange: '#FFE7CC',
      red: '#F9CBC8',
    },
    stroke: {
      '28': '#313034',
      '40': '#65626A',
      '60': '#98959D',
      '70': '#B2B1B4',
      '90': '#E5E5E6',
    },
  },
  accessibility: {
    focusVisible: function (
      outline = '2px solid blue',
      outlineOffset = '2px',
      borderRadius = '4px'
    ) {
      // Implement logic for focusVisible here
      // You might want to apply these styles or behavior for a focused element
      return {
        outline: outline,
        outlineOffset: outlineOffset,
        borderRadius: borderRadius,
      };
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
  customShadows: {
    z12: '0px 4px 20px rgba(0, 0, 0, 0.12)',
    z1: '',
    z8: '',
    z16: '',
    z20: '',
    z24: '',
    primary: '',
    secondary: '',
    info: '',
    success: '',
    warning: '',
    error: '',
    card: '',
    datePicker: '',
    dialog: '',
    dropdown: '',
    paperButton: '',
    buttonShadow: '',
    menuNestedShadow: '',
  },
});

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={mockTheme}>{ui}</ThemeProvider>);

describe('OverallCIRecommendation', () => {
  const baseProps = {
    programId: '123',
    projectId: '456',
    title: 'CI Title',
    recommendation: 'You should improve X.',
    recommendationButtonTitle: 'Read More',
  };

  it('renders the title and recommendation', () => {
    renderWithTheme(<OverallCIRecommendation {...baseProps} />);
    expect(screen.getByText('CI Title')).toBeInTheDocument();
    expect(screen.getByText('You should improve X.')).toBeInTheDocument();
  });

  it('renders the icon if provided', () => {
    renderWithTheme(<OverallCIRecommendation {...baseProps} icon="test-icon" />);
    const icon = screen.getByTestId('iconify');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('icon', 'test-icon');
  });

  it('renders button with PROGRAM-level link', () => {
    renderWithTheme(<OverallCIRecommendation {...baseProps} level={LevelType.PROGRAM} />);
    const button = screen.getByTestId('outlined-button');
    expect(button).toHaveTextContent('Read More');
    expect(button).toHaveAttribute('data-link', '/programs/123/communications');
  });

  it('renders button with PROJECT-level link as default', () => {
    renderWithTheme(<OverallCIRecommendation {...baseProps} />);
    const button = screen.getByTestId('outlined-button');
    expect(button).toHaveAttribute('data-link', '/programs/123/projects/456/communications');
  });

  it('uses provided link if level is not PROGRAM and link is passed', () => {
    renderWithTheme(<OverallCIRecommendation {...baseProps} link="/custom-link" />);
    expect(screen.getByTestId('outlined-button')).toHaveAttribute('data-link', '/custom-link');
  });

  it('sets aria-label on the button when altText is provided', () => {
    renderWithTheme(<OverallCIRecommendation {...baseProps} altText="CI Read Button" />);
    expect(screen.getByTestId('outlined-button')).toHaveAttribute('aria-label', 'CI Read Button');
  });
});
