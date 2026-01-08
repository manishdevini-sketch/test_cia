import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ProjectsContent from '@/stories/components/MegaMenu/ProjectsContent';
import '@testing-library/jest-dom';
import { useRouter } from 'next/navigation';
import useRoles from 'src/hooks/useRoles';
import { PATH_PAGE } from 'src/routes/paths';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { RiskLevel, Status } from 'src/constants/projects';
import { myProjectsLabels, noProjectsLabels } from 'src/_cmp_static/_cmp_my_projects';

// MUI
jest.mock('@mui/material', () => ({
  ...jest.requireActual('@mui/material'),
  useMediaQuery: jest.fn().mockReturnValue(true), // large screen
}));

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('src/hooks/useRoles', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('src/stories/components/MegaMenuNoData/MegaMenuNoData', () => ({
  MegaMenuNoData: ({ buttonTitle }: any) => <div data-testid="no-data">{buttonTitle}</div>,
}));

jest.mock('src/stories/components/Button', () => ({
  TextLink: ({ children, onClick }: any) => (
    <div data-testid="text-link" onClick={onClick}>
      {children}
    </div>
  ),
}));

jest.mock('src/stories/components/Tooltip', () => ({
  Tooltip: ({ title, children }: any) => <div title={title}>{children}</div>,
}));

jest.mock('src/stories/components/MegaMenu/HoverableTypography', () => ({
  __esModule: true,
  default: ({ children, onClick, onKeyDown }: any) => (
    <div data-testid="hoverable-typography" tabIndex={0} onClick={onClick} onKeyDown={onKeyDown}>
      {children}
    </div>
  ),
}));

// Helpers
const mockPush = jest.fn();
(useRouter as jest.Mock).mockReturnValue({ push: mockPush });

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
const projects = [
  {
    id: '1',
    title: 'Project A',
    status: 'InProgress' as Status,
    modifiedOn: '11/9/2023',
    ciCount: 10,
    commsCount: 11,
    sgCount: 12,
    createdOn: '11/9/2023',
    riskLevel: 'Low' as RiskLevel,
    percentCompleted: 12,
    description:
      'Enhance operational efficiency, reduce unnecessary expenditures, and optimize resource utilization across the organization.',
  },
];

describe('ProjectsContent', () => {
  const handleClose = jest.fn();
  const toggleDrawer = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders no data view for users without editor access', () => {
    (useRoles as jest.Mock).mockReturnValue({
      roleProvidesAccess: () => false,
    });

    render(
      <ProjectsContent
        programId="1"
        handleClose={handleClose}
        toggleDrawer={toggleDrawer}
        projects={[]}
      />
    );
    expect(screen.getByTestId('no-data')).toBeInTheDocument();
  });

  it('renders no data view for editor access', () => {
    (useRoles as jest.Mock).mockReturnValue({
      roleProvidesAccess: () => true,
    });

    render(
      <ProjectsContent
        programId="1"
        handleClose={handleClose}
        toggleDrawer={toggleDrawer}
        projects={[]}
      />
    );
    expect(screen.getByTestId('no-data')).toHaveTextContent(noProjectsLabels.createNewProject);
  });

  it('renders projects less than or equal to 2 and view all link', () => {
    (useRoles as jest.Mock).mockReturnValue({
      roleProvidesAccess: () => false,
    });
    const proj = [
      ...projects,
      {
        id: '2',
        title:
          'Lorem ipsum dolor sit amet consectetur adipisicing elit. Quasi numquam quidem natus incidunt repellendus tempora corporis minus quas maxime recusandae placeat, iure impedit. Voluptate inventore dolorem beatae tempore placeat expedita.',
        status: 'InProgress' as Status,
        modifiedOn: '11/9/2023',
        ciCount: 10,
        commsCount: 11,
        sgCount: 12,
        createdOn: '11/9/2023',
        riskLevel: 'Low' as RiskLevel,
        percentCompleted: 12,
        description:
          'Enhance operational efficiency, reduce unnecessary expenditures, and optimize resource utilization across the organization.',
      },
    ];
    render(
      <ThemeProvider theme={theme}>
        <ProjectsContent
          programId="program-123"
          handleClose={handleClose}
          toggleDrawer={toggleDrawer}
          projects={proj}
        />
      </ThemeProvider>
    );
    expect(screen.getAllByTestId('hoverable-typography')).toHaveLength(2);
    expect(screen.getByTestId('text-link')).toHaveTextContent('View all projects (2)');
  });

  it('calls router.push and handleClose when project is selected', () => {
    (useRoles as jest.Mock).mockReturnValue({
      roleProvidesAccess: () => false,
    });
    render(
      <ThemeProvider theme={theme}>
        <ProjectsContent
          programId="123"
          handleClose={handleClose}
          toggleDrawer={toggleDrawer}
          projects={projects}
        />
      </ThemeProvider>
    );
    const item = screen.getByTestId('hoverable-typography');
    fireEvent.click(item);
    expect(mockPush).toHaveBeenCalledWith(
      `${PATH_PAGE.cmpMyPrograms}/123${PATH_PAGE.cmpMyProjects}/1`
    );
    expect(handleClose).toHaveBeenCalled();
  });

  it('handles enter key press to select project', () => {
    (useRoles as jest.Mock).mockReturnValue({
      roleProvidesAccess: () => false,
    });
    render(
      <ThemeProvider theme={theme}>
        <ProjectsContent
          programId="456"
          handleClose={handleClose}
          toggleDrawer={toggleDrawer}
          projects={projects}
        />
      </ThemeProvider>
    );
    const item = screen.getByTestId('hoverable-typography');
    fireEvent.keyDown(item, { code: 'Enter' });
    expect(mockPush).toHaveBeenCalledWith(
      `${PATH_PAGE.cmpMyPrograms}/456${PATH_PAGE.cmpMyProjects}/1`
    );
    expect(handleClose).toHaveBeenCalled();
  });

  it('calls handleClose when View All Projects is clicked', () => {
    (useRoles as jest.Mock).mockReturnValue({
      roleProvidesAccess: () => false,
    });
    render(
      <ThemeProvider theme={theme}>
        <ProjectsContent
          programId="789"
          handleClose={handleClose}
          toggleDrawer={toggleDrawer}
          projects={projects}
        />
      </ThemeProvider>
    );
    const link = screen.getByTestId('text-link');
    fireEvent.click(link);
    expect(handleClose).toHaveBeenCalled();
  });
});
