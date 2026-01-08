import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material';
import DropdownElement from 'src/stories/components/DropdownButton/DropdownElement';
import { ICMPColors } from 'src/theme/customCMPColorsAndProps';

// Mock icons and components
jest.mock('src/icons/checkboxCheckedIcon', () => ({
  CheckboxCheckedIconDropDown: () => <div data-testid="checked-icon" />,
  CheckboxCheckedIconDropDownDisabled: () => <div data-testid="checked-disabled-icon" />,
}));

jest.mock('src/icons/checkboxIcon', () => ({
  CheckboxIconDisabled: () => <div data-testid="unchecked-disabled-icon" />,
  CheckboxIconDropDown: () => <div data-testid="unchecked-icon" />,
}));

jest.mock('src/stories/components/Button', () => ({
  RoundedButton: ({ text, handleClick }: { text: string; handleClick: () => void }) => (
    <button type="button" onClick={handleClick}>
      {text}
    </button>
  ),
}));

declare module '@mui/material/styles' {
  interface PaletteOptions {
    cmp: ICMPColors;
  }
}

interface FieldFormat {
  width: string;
  height: string;
}

interface GradientsPaletteOptions {
  primary: string;
  info: string;
  success: string;
  warning: string;
  error: string;
  blurTop: string;
  blurBottom: string;
}

const theme = createTheme({
  palette: {
    cmp: {
      grey: '#666',
      divider: '#ccc',
      hoverGrey: '#eee',
      greyShades: { 200: '#f2f2f2' },
    } as ICMPColors,
    grey: {
      600: '#999',
    },
    chart: {
      violet: {
        0: '',
      },
      green: {
        0: '',
      },
      yellow: {
        0: '',
      },
      red: {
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
  spacing: (factor) => `${factor * 4}px`,
  accessibility: {
    focusVisible: () => ({
      outline: '2px solid #000',
    }),
  },
  newPalette: {
    common: { black: '#000', white: '#fff' },
    primary: { contrastText: '#fff', main: '#1976d2', text: '#000' },
    secondary: { contrastText: '#fff', main: '#dc004e' },
    surface: {
      97: '#f7f7f7',
      96: '#f0f0f0',
      95: '#e0e0e0',
      92: '#c0c0c0',
      90: '#a0a0a0',
      82: '#808080',
    },
    stroke: { 28: '#000', 40: '#000', 60: '#000', 70: '#000', 90: '#000' },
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
    success: { 30: '', 40: '', 50: '', 70: '', 90: '' },
    warning: {
      yellow: { 30: '', 40: '', 50: '', 90: '', 95: '' },
      orange: { 30: '', 40: '', 50: '', 90: '', 95: '' },
    },
    alert: { 30: '', 40: '', 50: '', 70: '', 90: '', 100: '' },
    error: {
      30: '',
      40: '',
      50: '',
      70: '',
      90: '',
      100: '',
    },
    neutrals: {
      30: '',
      40: '',
      50: '',
      70: '',
      90: '',
      10: '',
      20: '',
      60: '',
      80: '',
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
    blue: {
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
    purple: {
      30: '',
      40: '',
      50: '',
      70: '',
      90: '',
      10: '',
      20: '',
      60: '',
      80: '',
      95: '',
    },
    grape: {
      30: '',
      40: '',
      50: '',
      70: '',
      90: '',
      10: '',
      20: '',
      60: '',
      80: '',
      95: '',
    },
    teal: {
      30: '',
      40: '',
      50: '',
      70: '',
      90: '',
      10: '',
      20: '',
      35: '',
      60: '',
      80: '',
      85: '',
      95: '',
    },
    grey: {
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
    chart: {
      green: '',
      yellow: '',
      orange: '',
      red: '',
    },
    stakeholderChart: [],
    divider: '14px 20px',
    borderRadius: {
      cardBorderRadius: '4px',
      cardSmallBorderRadius: '2px',
      cardMiddleBorderRadius: '3px',
    },
    blur: { blurEffect: '' },
    cmp: {
      axisFontColor: '#000',
      black: '#000',
      darkFooter: '#333',
      blackText: '#000',
      brown: '#A52A2A',
      chartBackgroundColor: '#FFF',
      chartScrollThumbColor: '#CCC',
      green: {},
      lightGrey: '#D3D3D3',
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
      divider: '14px 20px',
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
      hover: '#c0c0c0', // Replace with actual value from SURFACE[92]
      focus: '#1976d2', // Replace with actual value from BLUE[60]
      focusBackground: '#1976d2', // Replace with actual value from BLUE[60]
      hoverOpacity: 0.08,
      disabledOpacity: 0.48,
    },
    recommendation: { purple: '', teal: '' },
    icon: {
      green: '',
      yellow: '',
      orange: '',
      red: '',
    },
    chip: {
      green: '',
      yellow: '',
      orange: '',
      red: '',
    },
    accessible: { green: '', yellow: '', orange: '', red: '' },
  },
  form: {
    input: {
      textarea: {
        width: '',
        height: '',
      },
      freeTextField: { width: '', height: '' },
      customTextArea: { width: '', height: '' },
      default: { width: '', height: '' } as FieldFormat,
    },
  },
  newTypography: {
    fontFamily: '',
    fontFamilySecondary: '',
    fontWeightRegular: 0,
    fontWeightMedium: 0,
    fontWeightBold: 0,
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
    body: {
      regular: {
        xs: { fontSize: '12px' },
        l: { fontSize: '14px', lineHeight: '20px' },
        m: { fontSize: '14px', lineHeight: '20px' },
        s: { fontSize: '12px', lineHeight: '16px' },
      },
    },
    label: {
      regular: {
        l: { fontSize: '14px', lineHeight: '20px' },
        m: { fontSize: '14px', lineHeight: '20px' },
        s: { fontSize: '12px', lineHeight: '16px' },
      },
      medium: {
        xl: { fontSize: '', lineHeight: '' },
        l: { fontSize: '14px', lineHeight: '20px' },
        m: { fontSize: '14px', lineHeight: '20px' },
        s: { fontSize: '', lineHeight: '' },
      },
      semibold: {
        m: { fontSize: '14px', lineHeight: '20px' },
        s: { fontSize: '12px', lineHeight: '16px' },
      },
      divider: {
        m: { fontSize: '14px', lineHeight: '20px' },
      },
    },
    caption: {
      regular: { fontSize: '12px', lineHeight: '16px' },
      semibold: { fontSize: '12px', lineHeight: '16px' },
      medium: { fontSize: '12px', lineHeight: '16px' },
    },
    button: {
      l: { fontSize: '14px', lineHeight: '20px' },
      m: { fontSize: '12px', lineHeight: '18px' },
      s: { fontSize: '10px', lineHeight: '16px' },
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
});

interface FilterOption {
  id: string;
  displayName: string;
  columnName: string;
}

interface Filter {
  id: string;
  options: FilterOption[];
}

const mockFilters: Filter[] = [
  {
    id: 'department',
    options: [
      { id: '1', displayName: 'HR', columnName: 'dept' },
      { id: '2', displayName: 'IT', columnName: 'dept' },
    ],
  },
  {
    id: 'organization',
    options: [
      { id: '3', displayName: 'Org 1', columnName: 'org' },
      { id: '4', displayName: 'Org 2', columnName: 'org' },
    ],
  },
];

describe('DropdownElement', () => {
  const mockHandlers = {
    handleButtonClick: jest.fn(),
    handleOptionClick: jest.fn(),
    isCheckboxChecked: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test render with title and filter count
  test('renders with title and filter count', () => {
    render(
      <ThemeProvider theme={theme}>
        <DropdownElement title="Filters" filterOptions={mockFilters} {...mockHandlers} />
      </ThemeProvider>
    );

    expect(screen.getByText('2 Filters')).toBeInTheDocument();
    expect(screen.getAllByTestId('unchecked-icon')).toHaveLength(4);
  });

  // handles option clicks and keyboard events
  test('handles option clicks and keyboard events', () => {
    render(
      <ThemeProvider theme={theme}>
        <DropdownElement filterOptions={mockFilters} {...mockHandlers} />
      </ThemeProvider>
    );

    // Test click handler
    fireEvent.click(screen.getByText('HR'));
    expect(mockHandlers.handleOptionClick).toHaveBeenCalledWith('department', '1');

    // Test space key handler
    const itOption = screen.getByText('IT');
    fireEvent.keyDown(itOption, { key: ' ' });
    expect(mockHandlers.handleOptionClick).toHaveBeenCalledWith('department', '2');
  });

  //  disable options in organization filter when others are selected
  test('disables options in organization filter when others are selected', () => {
    mockHandlers.isCheckboxChecked.mockImplementation(
      (filterId, optionId) => filterId === 'organization' && optionId === '3'
    );

    render(
      <ThemeProvider theme={theme}>
        <DropdownElement filterOptions={mockFilters} {...mockHandlers} />
      </ThemeProvider>
    );

    const disabledOption = screen.getByText('Org 2');
    expect(disabledOption).toHaveStyle('color: #999');
    expect(screen.getByTestId('unchecked-disabled-icon')).toBeInTheDocument();
  });

  // shows apply button and handles click
  test('shows apply button and handles click', () => {
    render(
      <ThemeProvider theme={theme}>
        <DropdownElement buttonText="Apply Filters" filterOptions={mockFilters} {...mockHandlers} />
      </ThemeProvider>
    );

    const applyButton = screen.getByText('Apply Filters');
    fireEvent.click(applyButton);
    expect(mockHandlers.handleButtonClick).toHaveBeenCalled();
  });

  // handles checkbox states correctly
  test('handles checkbox states correctly', () => {
    mockHandlers.isCheckboxChecked.mockImplementation(() => true);

    render(
      <ThemeProvider theme={theme}>
        <DropdownElement filterOptions={mockFilters} {...mockHandlers} />
      </ThemeProvider>
    );

    expect(screen.getAllByTestId('checked-icon')).toHaveLength(4);
  });

  // hides checkboxes when showCheckboxes is false
  test('hides checkboxes when showCheckboxes is false', () => {
    render(
      <ThemeProvider theme={theme}>
        <DropdownElement filterOptions={mockFilters} showCheckboxes={false} {...mockHandlers} />
      </ThemeProvider>
    );

    expect(screen.queryByTestId('checked-icon')).not.toBeInTheDocument();
    expect(screen.getByText('HR').closest('button')).toHaveStyle('cursor: pointer');
  });
});

describe('Subtitle Rendering', () => {
  const mockHandlers = {
    handleButtonClick: jest.fn(),
    handleOptionClick: jest.fn(),
    isCheckboxChecked: jest.fn(),
  };
  test('renders subtitle when present', () => {
    const customFilters = [
      {
        id: 'test',
        subtitle: 'Department Filter',
        options: [{ id: '1', displayName: 'HR', columnName: 'dept' }],
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <DropdownElement filterOptions={customFilters} {...mockHandlers} />
      </ThemeProvider>
    );

    const subtitle = screen.getByText('Department Filter');
    expect(subtitle).toBeInTheDocument();
    expect(subtitle).toHaveStyle('padding-bottom: 12px');
    expect(subtitle).toHaveStyle('padding-left: 8px');
    expect(subtitle).toHaveStyle(`color: ${theme.palette.cmp.grey}`);
  });

  test('does not render subtitle when undefined', () => {
    const customFilters = [
      {
        id: 'test',
        options: [{ id: '1', displayName: 'HR', columnName: 'dept' }],
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <DropdownElement filterOptions={customFilters} {...mockHandlers} />
      </ThemeProvider>
    );

    expect(screen.queryByTestId('subtitle')).toBeNull();
  });

  test('handles empty subtitle string', () => {
    const customFilters = [
      {
        id: 'test',
        subtitle: '',
        options: [{ id: '1', displayName: 'HR', columnName: 'dept' }],
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <DropdownElement filterOptions={customFilters} {...mockHandlers} />
      </ThemeProvider>
    );

    expect(screen.queryByTestId('subtitle')).toBeNull();
  });
});

describe('ClickAway Handling', () => {
  const mockHandlers = {
    handleButtonClick: jest.fn(),
    handleOptionClick: jest.fn(),
    isCheckboxChecked: jest.fn(),
  };

  test('uses default empty function when onDropdownElementBlur undefined', () => {
    const { container } = render(
      <ThemeProvider theme={theme}>
        <DropdownElement filterOptions={mockFilters} {...mockHandlers} />
      </ThemeProvider>
    );

    // Verify click away doesn't throw errors
    expect(() => {
      fireEvent.click(document.body);
    }).not.toThrow();
  });

  test('handles falsy onDropdownElementBlur values', () => {
    const { rerender } = render(
      <ThemeProvider theme={theme}>
        <DropdownElement
          filterOptions={mockFilters}
          onDropdownElementBlur={undefined}
          {...mockHandlers}
        />
      </ThemeProvider>
    );

    fireEvent.click(document.body); // Should use default

    rerender(
      <ThemeProvider theme={theme}>
        <DropdownElement
          filterOptions={mockFilters}
          onDropdownElementBlur={undefined}
          {...mockHandlers}
        />
      </ThemeProvider>
    );

    fireEvent.click(document.body); // Should use default
  });
});

describe('Edge Cases', () => {
  const mockHandlers = {
    handleButtonClick: jest.fn(),
    handleOptionClick: jest.fn(),
    isCheckboxChecked: jest.fn(),
  };

  test('handles empty filterOptions', () => {
    render(
      <ThemeProvider theme={theme}>
        <DropdownElement filterOptions={[]} {...mockHandlers} />
      </ThemeProvider>
    );

    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  test('handles undefined filterOptions', () => {
    render(
      <ThemeProvider theme={theme}>
        <DropdownElement {...mockHandlers} />
      </ThemeProvider>
    );

    expect(screen.queryByRole('checkbox')).toBeNull();
  });
});
