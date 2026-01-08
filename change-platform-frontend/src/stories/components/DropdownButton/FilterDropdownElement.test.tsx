import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import FilterDropdownElement, {
  FilterOptionProps,
} from 'src/stories/components/DropdownButton/FilterDropdownElement';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { useMediaQuery } from '@mui/material';

jest.mock('@mui/material/useMediaQuery');

jest.mock('next/router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    pathname: '/',
    query: {},
    asPath: '/',
    prefetch: jest.fn().mockResolvedValue(undefined),
  }),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    prefetch: jest.fn().mockResolvedValue(undefined),
  }),
}));

jest.mock('src/stories/components/Tooltip', () => ({
  Tooltip: ({ title, children }) => (
    <div data-testid="tooltip" data-title={title}>
      {children}
    </div>
  ),
}));

jest.mock('@mui/material/styles', () => {
  const actual = jest.requireActual('@mui/material/styles');
  return {
    ...actual,
    createTheme: (options?: object) => {
      // Create the theme using the original function.
      const theme = actual.createTheme(options);
      // Ensure that theme.palette.icon exists and includes darkVioletOpacity.
      theme.palette.icon = {
        ...theme.palette.icon,
        darkVioletOpacity: theme.palette.icon?.darkVioletOpacity || 'rgba(107,33,168,0.5)',
      };
      return theme;
    },
  };
});

// Suppress only the Grid xs prop warning
const originalConsoleError1 = console.error;
const errorSpy = jest.spyOn(console, 'error').mockImplementation((...args) => {
  if (
    typeof args[0] === 'string' &&
    args[0].includes('The prop `xs` of `Grid` can only be used together with the `item` prop')
  ) {
    return;
  }
  originalConsoleError1(...args);
});
afterAll(() => {
  errorSpy.mockRestore();
});

// Updated custom theme to include missing properties
const customTheme = createTheme({
  components: {
    MuiGrid: {
      defaultProps: {
        // Ensure grid items use 'item' prop with size props
        // disableEqualOverflow: true,
      },
    },
    MuiTypography: {
      defaultProps: {
        // Prevent <p> nesting issues by defaulting to div
        component: 'div',
      },
    },
  },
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

  typography: {
    bodyRegularSmall: {
      fontSize: '12px',
    },
    roundButtonText: {},
    subNavbar: {},
    chipText: {},
    outlineButtonText: {},
    selectOption: {},
    changeImpactsCardTitle: {},
    changeImpactsCardDescription: {},
    changeImpactsCardButton: {},
    // Add other missing properties here
  },
  palette: {
    grey: {
      400: '#667085',
      500: '#1D2939',
    },
    cmp: {
      grey: '#98A2B3',
      hoverGrey: 'rgba(255, 255, 255, 0.04)',
      axisFontColor: '',
      black: '',
      darkFooter: '',
      blackText: '',
      brown: '',
      chartBackgroundColor: '',
      chartScrollThumbColor: '',
      green: {},
      lightGrey: '',
      greyShades: {},
      darkGrey: '',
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
      primaryPurple: {},
    },
    chart: {
      green: { 0: '#38C74B' },
      yellow: { 0: '#FFB11A' },
      red: { 0: '#E3291C' },
      violet: {
        0: '',
      },
      blue: {
        0: '',
      },
    },
    gradients: {
      info: '',
      primary: '',
      success: '',
      warning: '',
      error: '',
      blurTop: '',
      blurBottom: '',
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
    icon: {
      green: '#34A643',
      yellow: '#E39D17',
      orange: '#CC6D00',
      red: '#BC2318',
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
    focusVisible: (outline?: string, outlineOffset?: string, borderRadius?: string | number) => ({
      outline: `2px solid blue`,
      outlineOffset: outlineOffset || '2px',
    }),
  },
  spacing: (factor: number) => `${factor * 4}px`,
});

describe('FilterDropdownElement', () => {
  let mockSetFilters;
  let mockOnFilterSave;
  let mockOnOptionClick;

  beforeEach(() => {
    mockSetFilters = jest.fn();
    mockOnFilterSave = jest.fn();
    mockOnOptionClick = jest.fn();
  });

  const filterOptions: FilterOptionProps[] = [
    {
      columnName: 'category',
      options: ['Option 1', 'Option 2', 'Option 3'],
      type: 'checkbox',
      subtitle: 'Category',
    },
    {
      columnName: 'status',
      options: ['Active', 'Inactive'],
      type: 'checkbox',
      subtitle: 'Status',
    },
  ];

  const savedFilterState = { category: ['Option 1'], status: ['Active'] };

  const setup = (props = {}) =>
    render(
      <ThemeProvider theme={customTheme}>
        <FilterDropdownElement
          filterOptions={filterOptions}
          setFilters={mockSetFilters}
          onFilterSave={mockOnFilterSave}
          onOptionClick={mockOnOptionClick}
          savedFilterState={savedFilterState}
          {...props}
        />
      </ThemeProvider>
    );

  it('renders correctly', () => {
    setup();
    expect(screen.getByRole('button', { name: /show results/i })).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('triggers save handler', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: /show results/i }));
    expect(mockOnFilterSave).toHaveBeenCalled();
    expect(mockSetFilters).toHaveBeenCalledWith(savedFilterState);
  });

  it('handles empty savedFilterState gracefully', () => {
    setup({ savedFilterState: {} });
    fireEvent.click(screen.getByRole('button', { name: /show results/i }));
    expect(mockSetFilters).toHaveBeenCalledWith({});
  });

  it('displays options correctly', () => {
    setup();
    // Use getByText to locate option text
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('disables options when isDisabled is true', () => {
    setup({ isDisabled: true });
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(mockOnOptionClick).not.toHaveBeenCalled();
  });

  it('handles checkbox selection', () => {
    setup();
    const checkboxes = screen.getAllByRole('checkbox');
    const option2Checkbox = checkboxes[1]; // Assuming the second checkbox corresponds to "Option 2"
    fireEvent.click(option2Checkbox);
    expect(mockOnOptionClick).toHaveBeenCalledWith(
      expect.objectContaining({ columnName: 'category', type: 'checkbox' }),
      'Option 2'
    );
  });

  // NEW TEST: Cover the RadioGroup branch
  it('renders radio options correctly and handles selection', () => {
    setup({ isRadio: true });
    const radios = screen.getAllByRole('radio');
    expect(radios.length).toBe(5);
    // Simulate selecting the second radio option from the first filter group
    fireEvent.click(radios[1]);
    expect(mockOnOptionClick).toHaveBeenCalledWith(
      expect.objectContaining({ columnName: 'category', type: 'checkbox' }),
      'Option 2'
    );
  });

  // NEW TEST - Cover useEffect for tableRef and buttonRef dimensions using computed style
  it('updates dropdown dimensions based on tableRef and buttonRef', () => {
    const fakeTableRef = document.createElement('div');
    fakeTableRef.getBoundingClientRect = () => ({
      width: 100,
      x: 0,
      y: 0,
      height: 50,
      top: 0,
      left: 0,
      right: 100,
      bottom: 50,
      toJSON: () => ({}),
    });
    const fakeButtonRef = document.createElement('div');
    fakeButtonRef.getBoundingClientRect = () => ({
      width: 50,
      x: 20,
      y: 0,
      height: 50,
      top: 0,
      left: 20,
      right: 70,
      bottom: 50,
      toJSON: () => ({}),
    });
    const { container } = setup({ tableRef: fakeTableRef, buttonRef: fakeButtonRef });
    const boxElements = container.querySelectorAll('div.MuiBox-root');
    let dropdownBox: HTMLElement | null = null;
    boxElements.forEach((el) => {
      const style = window.getComputedStyle(el);
      if (style.right === '20px') {
        dropdownBox = el as HTMLElement;
      }
    });
    expect(dropdownBox).toBeTruthy();
  });

  // NEW TEST - Cover the pagination
  it('changes page when pagination arrows are clicked', () => {
    const multipleFilterOptions = [
      ...filterOptions,
      { columnName: 'type', options: ['Type 1'], type: 'checkbox', subtitle: 'Type' },
      { columnName: 'location', options: ['Location 1'], type: 'checkbox', subtitle: 'Location' },
      { columnName: 'department', options: ['Dept 1'], type: 'checkbox', subtitle: 'Department' },
    ];

    setup({ filterOptions: multipleFilterOptions });
    // Verify that the initial page shows these subtitles.
    expect(screen.getByText('Category')).toBeVisible();
    expect(screen.getByText('Status')).toBeVisible();
    expect(screen.getByText('Type')).toBeVisible();
    // Instead of relying on a fixed index, select the last button as the right arrow.
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);
    const rightArrow = buttons[buttons.length - 1];
    // Click the right arrow to change page.
    fireEvent.click(rightArrow);
    // Verify that the new page's subtitles are now visible.
    expect(screen.getByText('Location')).toBeVisible();
    expect(screen.getByText('Department')).toBeVisible();
  });

  it('sets optionsPerPage to 4 for medium screens', () => {
    (useMediaQuery as jest.Mock)
      .mockImplementationOnce(() => true) // isBetweenLgXL
      .mockImplementationOnce(() => false);

    const multipleFilterOptions = [
      { columnName: '1', subtitle: '1', type: 'checkbox', options: [] },
      { columnName: '2', subtitle: '2', type: 'checkbox', options: [] },
      { columnName: '3', subtitle: '3', type: 'checkbox', options: [] },
      { columnName: '4', subtitle: '4', type: 'checkbox', options: [] },
      { columnName: '5', subtitle: '5', type: 'checkbox', options: [] },
    ];

    setup({ filterOptions: multipleFilterOptions });
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.queryByText('5')).not.toBeInTheDocument();
  });

  it('displays tooltip for truncated options', () => {
    const longOption = 'A very long option name exceeding 18 characters';
    const filterOptionsWithLongOption = [
      {
        columnName: 'test',
        options: [longOption],
        type: 'checkbox',
        subtitle: 'Test',
      },
    ];

    setup({ filterOptions: filterOptionsWithLongOption });

    const truncatedText = screen.getByText(/\.\.\./);
    expect(truncatedText).toBeInTheDocument();

    const tooltip = screen.getByTestId('tooltip');
    expect(tooltip).toHaveAttribute('data-title', longOption);
  });
});
