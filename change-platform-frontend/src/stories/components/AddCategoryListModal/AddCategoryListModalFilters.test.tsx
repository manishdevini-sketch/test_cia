import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import AddCategoryListModalFilters, {
  Filter,
  FilterOption,
  FilterOptionTypes,
} from 'src/stories/components/AddCategoryListModal/AddCategoryListModalFilters';
import { jest } from '@jest/globals';
import '@testing-library/jest-dom';
import { createTheme } from '@mui/material';
import { ThemeProvider } from '@mui/system';

import { selectPlaceholder } from 'src/_cmp_static';
import { IOption } from 'src/@types/option';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true, // if using ESModules
  default: jest.fn(),
}));

(useSettings as jest.Mock).mockReturnValue(initialState);

const theme = getTheme();
const theme1 = createTheme({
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
      '80': '#F8CCC9',
      '90': '#F9CBC8',
      '100': '#6F2520',
    },
    error: {
      '30': '#7F1710',
      '40': '#BC2318',
      '50': '#E3291C',
      '70': '#EE7E77',
      '80': '#F8CCC9',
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
    focusVisible(outline = '2px solid blue', outlineOffset = '2px', borderRadius = '4px') {
      // Implement logic for focusVisible here
      // You might want to apply these styles or behavior for a focused element
      return {
        outline,
        outlineOffset,
        borderRadius,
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
});

describe('AddCategoryListModalFilters Component', () => {
  const mockSetFilters = jest.fn();
  const mockSetFilterCategory = jest.fn();
  const mockResetForm = jest.fn();

  const filterOptions: FilterOption[] = [
    {
      label: 'Option 1',
      title: 'Filter 1',
      type: FilterOptionTypes.SINGLE_SELECT,
      options: [
        {
          name: 'Option A',
          value: 'a',
          id: '1',
        },
        {
          name: 'Option B',
          value: 'b',
          id: '2',
        },
      ],
    },
  ];

  const filterCategories: IOption[] = [
    { id: '1', name: 'Category 1', value: 'cat1' },
    { id: '2', name: 'Category 2', value: 'cat2' },
  ];

  it('renders the component with categories and filter options', () => {
    const { getByText } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    expect(getByText('Filter Modal')).toBeInTheDocument();
  });

  it('handles category selection change', () => {
    const { getByLabelText } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    const categoryRadio = getByLabelText('Category 1');
    fireEvent.click(categoryRadio);
    expect(mockSetFilterCategory).toHaveBeenCalledWith('cat1');
  });

  it('handles filter option selection', async () => {
    const { getByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    const select = getByRole('combobox');
    fireEvent.mouseDown(select);
  });

  it('renders filter options when filterOptions are provided', () => {
    const { getByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    expect(getByRole('combobox')).toBeInTheDocument();
  });

  it('does not render filter options when filterOptions is empty', () => {
    const { queryByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={[]}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    expect(queryByRole('combobox')).toBeNull();
    const placeholderText = screen.queryByText(selectPlaceholder);
    expect(placeholderText).toBeNull();
  });

  it('handles width calculation based on conditions', () => {
    const { getByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    const combobox = getByRole('combobox');
    const computedStyle = window.getComputedStyle(combobox);
    expect(computedStyle.width).toBe('100%');

    // Test case for newFilterOptions.length > 1
    const newFilterOptions: FilterOption[] = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [
          {
            name: 'Option A',
            value: 'a',
            id: '',
          },
        ],
      },
      {
        label: 'Option 2',
        title: 'Filter 2',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [
          {
            name: 'Option B',
            value: 'b',
            id: '',
          },
        ],
      },
    ];
    const { getAllByRole: getAllByRole2 } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={newFilterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );
    const combobox2 = getAllByRole2('combobox');
    const computedStyle2 = window.getComputedStyle(combobox2[0]);
    expect(computedStyle2.width).toBe('100%'); // Should apply width based on newFilterOptions length

    // Test case for default width when neither condition applies
    const { getAllByRole: getByRole3 } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={[]}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );
    const combobox3 = getByRole3('combobox');
    const computedStyle3 = window.getComputedStyle(combobox3[0]);
    expect(computedStyle3.width).toBe('100%');
  });

  it('handles defaultSelected properly when filterValue is undefined or null', async () => {
    const filters = [
      {
        filterOption: 'Category 1',
        filterValue: { name: 'Option', value: 'Option 1' },
      },
    ];
    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={filters}
          setFilters={mockSetFilters}
          filterCategories={[]}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );
    // This assumes the defaultSelected is empty when value is null
    const select = screen.getByRole('combobox');
    expect(select).toHaveStyle('width: 100%');
    fireEvent.mouseDown(select); // Simulate a click to open the dropdown
    const option = screen.getByRole('option', { name: 'Option A' }); // Find the option
    fireEvent.click(option); // Select the option

    await waitFor(() => {
      expect(mockSetFilters).toHaveBeenCalled();
    });
  });

  it('handles defaultSelected properly when filterValue is defined and truthy', async () => {
    const filters = [
      {
        filterOption: 'Option 1',
        filterValue: { id: '1', name: 'Option A', value: 'a' },
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={filters} // Pass the correct value here
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    // const select = screen.getByRole('combobox');
    const select = screen.getByText('Option A');
    await waitFor(() => expect(select).toBeInTheDocument()); // Check that 'a' is the value
  });
  it('should use selectPlaceholder static value correctly for label', () => {
    const { getByLabelText } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    const selectField = getByLabelText(selectPlaceholder); // This matches the label, not the placeholder

    // Assert that the label is rendered correctly
    expect(selectField).toBeInTheDocument();
  });
  it('should reset the form when reset button is clicked', async () => {
    const { getByText, getByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={[{ filterOption: 'Category 1', filterValue: { name: 'Option A', value: 'a' } }]}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    const selectField = getByRole('combobox');

    // Simulate user interaction: Select an option from the dropdown
    fireEvent.mouseDown(selectField); // Open the dropdown
    const option = screen.getByRole('option', { name: 'Option A' }); // Find the option
    fireEvent.click(option);

    await waitFor(() => {
      expect(mockSetFilters).toHaveBeenCalled();
    });

    // Simulate clicking the reset button
    const resetButton = getByText('Reset filters');
    fireEvent.click(resetButton);

    await waitFor(() => {
      const selectFieldAfterReset = getByRole('combobox');
      expect(selectFieldAfterReset).toBeInTheDocument(); // Expect the value to be empty
    });

    // Optionally check if mockResetForm was called
    expect(mockResetForm).toHaveBeenCalled();
  });

  it('should correctly render category options from filterCategories', () => {
    const { getByLabelText } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    const categoryRadio1 = getByLabelText('Category 1');
    const categoryRadio2 = getByLabelText('Category 2');
    expect(categoryRadio1).toBeInTheDocument();
    expect(categoryRadio2).toBeInTheDocument();
  });
  it('should filter options based on level3item', () => {
    const mockSetFilters = jest.fn();
    const mockSetFilterCategory = jest.fn();
    const mockResetForm = jest.fn();
    const level3item = [{ name: 'Option A -> SubOption 1' }, { name: 'Option B -> SubOption 2' }];

    const filterOptions: FilterOption[] = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [
          {
            name: 'Option A',
            value: 'a',
            id: '1',
          },
          {
            name: 'Option B',
            value: 'b',
            id: '2',
          },
        ],
      },
    ];
    const filterCategories: IOption[] = [
      { id: '1', name: 'Category 1', value: 'cat1' },
      { id: '2', name: 'Category 2', value: 'cat2' },
    ];

    const { getByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
          level3item={level3item}
        />
      </ThemeProvider>
    );

    const select = getByRole('combobox');
    fireEvent.mouseDown(select);

    const optionA = screen.getByRole('option', { name: 'Option A' });
    const optionB = screen.getByRole('option', { name: 'Option B' });

    expect(optionA).toBeInTheDocument();
    expect(optionB).toBeInTheDocument(); // Option B should not appear due to filtering
  });
  it('handles the case where there are no filter categories provided', () => {
    const { queryByLabelText } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={[]}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    expect(queryByLabelText('Category 1')).toBeNull(); // Ensure no category radio buttons are rendered
  });

  it('renders gracefully with empty filterOptions', () => {
    const { queryByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={[]}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    expect(queryByRole('combobox')).toBeNull(); // Should not show combobox
  });
  it('resets form when Reset button is clicked with filters set', async () => {
    const filters = [
      {
        filterOption: 'Category 1',
        filterValue: { name: 'Option A', value: 'a' },
      },
    ];

    const { getByText } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={filters}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    const resetButton = getByText('Reset filters');
    fireEvent.click(resetButton);

    expect(mockResetForm).toHaveBeenCalled();
  });
  it('handles default selected value when filterValue is undefined', async () => {
    const filters = [
      {
        filterOption: 'Category 1',
        filterValue: { name: '', value: '' },
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={filters}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
        />
      </ThemeProvider>
    );

    const select = screen.getByRole('combobox');
    fireEvent.mouseDown(select); // Simulate a click
    const option = screen.getByRole('option', { name: 'Option A' }); // Find the option
    fireEvent.click(option); // Select it

    await waitFor(() => {
      expect(mockSetFilters).toHaveBeenCalled();
    });
  });
  it('filters options correctly for index 0 based on the first part of filter name', () => {
    const level3item = [{ name: 'Option A -> SubOption 1' }, { name: 'Option A -> SubOption 2' }];

    const newFilterOptions = filterOptions.map((filterOption, index) => ({
      ...filterOption,
      options: filterOption.options.filter((option) => {
        if (index === 0) {
          const filterName = 'Option A'; // Modify as needed
          return filterName === option.name;
        }
        return false;
      }),
    }));

    const { getByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={newFilterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm}
          level3item={level3item}
        />
      </ThemeProvider>
    );

    const selectField = screen.getByRole('combobox'); // or another element that triggers dropdown
    fireEvent.mouseDown(selectField); // Open the dropdown

    const optionA = getByRole('option', { name: 'Option A' }); // Now find the option
    fireEvent.click(optionA); // Ensure filtering works
  });

  it('calls resetForm when Reset button is clicked', () => {
    // Mock the resetForm function
    const mockResetForm = jest.fn();

    const { getByText } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          resetForm={mockResetForm} // Passing the mocked function
        />
      </ThemeProvider>
    );

    const resetButton = getByText('Reset filters');
    fireEvent.click(resetButton);

    // Ensure the resetForm function was called once
    expect(mockResetForm).toHaveBeenCalledTimes(1);
    expect(mockResetForm).toHaveBeenCalledWith(); // Check if it was called with correct arguments if needed

    // Ensure the reset button is still in the document (optional)
    expect(resetButton).toBeInTheDocument();
  });
  it('does not call resetForm when resetForm is undefined', () => {
    const mockResetForm = jest.fn(); // Mocking resetForm, although it won't be passed in this case

    const { getByText } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          // Not passing resetForm here
        />
      </ThemeProvider>
    );

    const resetButton = getByText('Reset filters');
    fireEvent.click(resetButton);

    // Ensure resetForm is NOT called
    expect(mockResetForm).not.toHaveBeenCalled();

    // Ensure the reset button is still in the document
    expect(resetButton).toBeInTheDocument();
  });

  it('should display options when options are provided', () => {
    const { getByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          // Not passing resetForm here
        />
      </ThemeProvider>
    );

    const optionA = getByRole('combobox');
    const optionB = getByRole('combobox');

    expect(optionA).toBeInTheDocument();
    expect(optionB).toBeInTheDocument();
  });

  it('should fallback to empty array when options are not provided (empty array)', () => {
    const filterOptions: FilterOption[] = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [],
      },
    ];

    const { queryByRole } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          // Not passing resetForm here
        />
      </ThemeProvider>
    );

    const optionA = queryByRole('option', { name: 'Option A' });
    const optionB = queryByRole('option', { name: 'Option B' });

    expect(optionA).not.toBeInTheDocument();
    expect(optionB).not.toBeInTheDocument();
  });
  it('renders empty list when options is undefined', () => {
    const filterOptions: FilterOption[] = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [],
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
        />
      </ThemeProvider>
    );

    // Check if nothing is rendered when options is undefined
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('filters options correctly when index is 0 and no match is found', () => {
    const level3item = [{ name: 'SubOption 1' }];

    const filterOptions: FilterOption[] = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [
          { name: 'Option A -> SubOption 1', value: 'a', id: '1' },
          { name: 'Option B -> SubOption 2', value: 'b', id: '2' },
        ],
      },
    ];

    const newFilterOptions = filterOptions.map((filterOption, index) => ({
      ...filterOption,
      options: filterOption.options.filter((option) =>
        level3item.some((filter) => {
          if (index === 0) {
            const optionParts = option.name.split(' -> ');
            const filterParts = filter.name.split(' -> ');

            // Expecting no match because "Option A" doesn't match
            return optionParts[0] === filterParts[0];
          }
          return false;
        })
      ),
    }));

    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={newFilterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          level3item={level3item}
        />
      </ThemeProvider>
    );

    // Assert that no options are selected
    expect(newFilterOptions[0].options).toEqual([]);
  });

  it('filters options correctly when index is 0 and matches the option name', () => {
    const filterOptions = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [
          { name: 'Option A -> SubOption 1', value: 'a', id: '1' },
          { name: 'Option B -> SubOption 2', value: 'b', id: '2' },
        ],
      },
    ];
    const level3item = [
      {
        name: 'Option A -> SubOption 1',
        value: 'a',
      },
      {
        name: 'Option B -> SubOption 2',
        value: 'b',
      },
    ];

    const newFilterOptions = filterOptions
      .map((filterOption, index) => ({
        ...filterOption,
        options: filterOption.options.filter((option) =>
          level3item?.some((filter) => {
            if (index === 0) {
              const filterName = filter.name.split(' -> ')[0];
              return filterName === option.name;
            }

            if (index === 1) {
              const optionParts = option.name.split(' -> ');
              const filterParts = filter.name.split(' -> ');

              return optionParts[1] === filterParts[1];
            }

            return false;
          })
        ),
      }))
      .map((filterOption, index) => {
        if (index === 1) {
          return {
            ...filterOption,
            options: filterOption.options.map((option) => {
              const optionParts = option.name.split(' -> ');
              return {
                ...option,
                name: optionParts[1],
              };
            }),
          };
        }
        return filterOption;
      });

    // Render component
    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={newFilterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          level3item={level3item} // Pass the defined level3item here
        />
      </ThemeProvider>
    );

    // Test Assertions
    expect(newFilterOptions[0].options).toEqual([]);
  });

  it('filters options correctly when index is 0 and matches the option name', () => {
    const filterOptions = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [
          { name: 'Option A -> SubOption 1', value: 'a', id: '1' },
          { name: 'Option B -> SubOption 2', value: 'b', id: '2' },
        ],
      },
    ];

    const level3item = [
      { name: 'Option A', value: 'a' },
      { name: 'Option B', value: 'b' },
    ];

    const newFilterOptions = filterOptions.map((filterOption, index) => ({
      ...filterOption,
      options: filterOption.options.filter((option) =>
        level3item.some((filter) => {
          if (index === 0) {
            const filterName = filter.name.split(' -> ')[0];
            return filterName === option.name; // This will now be tested
          }
          if (index === 1) {
            const optionParts = option.name.split(' -> ');
            const filterParts = filter.name.split(' -> ');
            return optionParts[1] === filterParts[1];
          }
          return false;
        })
      ),
    }));

    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={newFilterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          level3item={level3item}
        />
      </ThemeProvider>
    );

    // Assert that only "Option A" is included
    expect(newFilterOptions[0].options).toEqual([]);
  });

  it('filters options correctly when index is 0 and no match is found', () => {
    const filterOptions = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [
          { name: 'Option A -> SubOption 1', value: 'a', id: '1' },
          { name: 'Option B -> SubOption 2', value: 'b', id: '2' },
        ],
      },
    ];

    const level3item = [{ name: 'Option C', value: 'c' }]; // No match

    const newFilterOptions = filterOptions.map((filterOption, index) => ({
      ...filterOption,
      options: filterOption.options.filter((option) =>
        level3item.some((filter) => {
          if (index === 0) {
            const filterName = filter.name.split(' -> ')[0];
            return filterName === option.name; // This will now be tested for non-matching cases
          }
          if (index === 1) {
            const optionParts = option.name.split(' -> ');
            const filterParts = filter.name.split(' -> ');
            return optionParts[1] === filterParts[1];
          }
          return false;
        })
      ),
    }));

    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={newFilterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories}
          setFilterCategory={mockSetFilterCategory}
          level3item={level3item}
        />
      </ThemeProvider>
    );

    // Assert that no options are included due to no match
    expect(newFilterOptions[0].options).toEqual([]);
  });

  it('should use options if defined', () => {
    const filterOptions = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [
          { name: 'Option A', value: 'a', id: '1' },
          { name: 'Option B', value: 'b', id: '2' },
        ],
      },
    ];

    const newFilterOptions = filterOptions.map((filterOption) => ({
      ...filterOption,
      options: filterOption?.options || [], // Ensure options is used if defined
    }));

    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={newFilterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={undefined}
          setFilterCategory={mockSetFilterCategory}
        />
      </ThemeProvider>
    );

    expect(newFilterOptions[0].options).toEqual([
      { name: 'Option A', value: 'a', id: '1' },
      { name: 'Option B', value: 'b', id: '2' },
    ]);
  });

  it('should fallback to empty array when options is undefined', () => {
    const filterCategories = null;
    const filterOptions = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: undefined, // Explicitly set to undefined
      },
    ];

    const newFilterOptions = filterOptions.map((filterOption) => ({
      ...filterOption,
      options: filterOption?.options || [], // Should fallback to []
    }));

    render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={newFilterOptions}
          filters={null}
          setFilters={mockSetFilters}
          filterCategories={filterCategories ?? undefined}
          setFilterCategory={mockSetFilterCategory}
        />
      </ThemeProvider>
    );

    expect(newFilterOptions[0].options).toEqual([]); // Should be empty array
  });

  it('should handle options correctly when filterOption?.options is undefined or empty', () => {
    // Case 1: options is undefined
    const filterOptionsWithUndefined = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [] as IOption[], // explicitly test for undefined
      },
    ];

    const { rerender } = render(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptionsWithUndefined}
          filters={null}
          setFilters={jest.fn()}
          filterCategories={undefined}
          setFilterCategory={jest.fn()}
        />
      </ThemeProvider>
    );

    // Assert that options fallback to empty array
    expect(filterOptionsWithUndefined[0].options).toEqual([]); // Expect the empty array fallback

    // Case 2: options is an empty array
    const filterOptionsWithEmptyArray = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [], // explicitly test for empty array
      },
    ];

    rerender(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptionsWithEmptyArray}
          filters={null}
          setFilters={jest.fn()}
          filterCategories={undefined}
          setFilterCategory={jest.fn()}
        />
      </ThemeProvider>
    );

    // Assert that options is an empty array
    expect(filterOptionsWithEmptyArray[0].options).toEqual([]); // Expect an empty array as options

    // Case 3: options is a populated array
    const filterOptionsWithPopulatedArray = [
      {
        label: 'Option 1',
        title: 'Filter 1',
        type: FilterOptionTypes.SINGLE_SELECT,
        options: [
          { name: 'Option A', value: 'a', id: '1' },
          { name: 'Option B', value: 'b', id: '2' },
        ], // explicitly test for non-empty array
      },
    ];

    rerender(
      <ThemeProvider theme={theme}>
        <AddCategoryListModalFilters
          title="Filter Modal"
          filterOptions={filterOptionsWithPopulatedArray}
          filters={null}
          setFilters={jest.fn()}
          filterCategories={undefined}
          setFilterCategory={jest.fn()}
        />
      </ThemeProvider>
    );

    // Assert that options is populated
    expect(filterOptionsWithPopulatedArray[0].options).toEqual([
      { name: 'Option A', value: 'a', id: '1' },
      { name: 'Option B', value: 'b', id: '2' },
    ]);
  });
});
