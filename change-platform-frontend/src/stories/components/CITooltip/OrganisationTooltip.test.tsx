// react
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// components
import OrganisationTooltip from 'src/stories/components/CITooltip/OrganisationTooltip';

// hooks
import useChangeImpactsPersona from 'src/hooks/backend/useChangeImpactsPersona';

// mui
import { ThemeProvider } from '@mui/material';

// utils
import { getTheme } from 'src/theme';

jest.mock('src/hooks/backend/useChangeImpactsPersona');

const mockUseChangeImpactsPersona = useChangeImpactsPersona as jest.MockedFunction<
  typeof useChangeImpactsPersona
>;

const mockCIData = [
  {
    id: 'C725FE3B-E2F2-4037-81E5-E9A426C33A25',
    CIs: 1623,
    employees: 540,
    commscount: 24,
    perception: 3.9,
    technologyavg: 4.2,
    peopleavg: 4.0,
    processavg: 4.3,
  },
  {
    id: 'AB12FE3B-9988-4037-91B5-E9A426C31B87',
    CIs: 1623,
    employees: 540,
    commscount: 24,
    perception: 3.9,
    technologyavg: 4.2,
    peopleavg: 4.0,
    processavg: 4.3,
  },
  {
    id: 'DE45FE3B-44B2-4537-A9E3-E9A426C39319',
    CIs: 1623,
    employees: 540,
    commscount: 24,
    perception: 3.9,
    technologyavg: 4.2,
    peopleavg: 4.0,
    processavg: 4.3,
  },
];

describe('OrganisationTooltip', () => {
  const mockSetOpenFirstColumnTooltip = jest.fn();

  beforeEach(() => {
    mockUseChangeImpactsPersona.mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          peopleaverage: 3.5,
          processaverage: 4.2,
          technologyaverage: 2.8,
          commsCount: 10,
          perceptionOfChange: 'High',
          ciCount: 7,
          employees: '100',
          impact: 0,
          name: '',
          id: '',
          projectId: '',
        },
      ],
    });
  });

  it('renders the tooltip with correct data', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <OrganisationTooltip
          row={mockCIData[0]}
          switchType="IT Transformation Office"
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
          activeIndex={0}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('High | 3.5')).toBeInTheDocument();
    expect(screen.getByText('People')).toBeInTheDocument();
    expect(screen.getByText('Process')).toBeInTheDocument();
    expect(screen.getByText('Technology')).toBeInTheDocument();
    expect(screen.getByText('Change interventions')).toBeInTheDocument();
    expect(screen.getByText('Perception')).toBeInTheDocument();
    expect(screen.getByText('CIs')).toBeInTheDocument();
    expect(screen.getByText('Employees')).toBeInTheDocument();
  });

  it('calls setOpenFirstColumnTooltip when close icon is clicked', () => {
    const { container } = render(
      <ThemeProvider theme={getTheme}>
        <OrganisationTooltip
          row={mockCIData[0]}
          switchType="IT Transformation Office"
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
          activeIndex={0}
        />
      </ThemeProvider>
    );

    const closeButton = container.querySelector('div[style*="cursor: pointer"]');
    fireEvent.click(closeButton!);

    expect(mockSetOpenFirstColumnTooltip).toHaveBeenCalledWith(false);
  });

  it('displays loading skeletons when data is loading', () => {
    mockUseChangeImpactsPersona.mockReturnValueOnce({
      isLoadingpersonaPopupData: true,
      personaPopupData: [],
    });

    const { container } = render(
      <ThemeProvider theme={getTheme}>
        <OrganisationTooltip
          row={mockCIData[0]}
          switchType="IT Transformation Office"
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
          activeIndex={0}
        />
      </ThemeProvider>
    );

    const skeletons = container.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons).toHaveLength(10);
  });

  it('handles missing personaPopupData gracefully', () => {
    mockUseChangeImpactsPersona.mockReturnValueOnce({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          ciCount: 0,
          commsCount: 0,
          impact: 0,
          name: '',
          perceptionOfChange: '',
          id: '',
          projectId: '',
          employees: '',
          peopleaverage: 0,
          processaverage: 0,
          technologyaverage: 0,
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <OrganisationTooltip
          row={mockCIData[0]}
          switchType="Change Management Office"
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
          activeIndex={0}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('undefined details')).toBeInTheDocument();
    expect(screen.getAllByText('0')).toHaveLength(2);
  });

  it('renders people average base on the new implementation for displaying decimal', () => {
    mockUseChangeImpactsPersona.mockReturnValueOnce({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          ciCount: 0,
          commsCount: 0,
          impact: 0,
          name: '',
          perceptionOfChange: '',
          id: '',
          projectId: '',
          employees: '',
          peopleaverage: 0.00009,
          processaverage: 0,
          technologyaverage: 0,
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <OrganisationTooltip
          row={mockCIData[0]}
          switchType="IT Transformation Office"
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
          activeIndex={0}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Very Low | 0.1')).toBeInTheDocument();
  });

  it('renders process average base on the new implementation for displaying decimal', () => {
    mockUseChangeImpactsPersona.mockReturnValueOnce({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          ciCount: 0,
          commsCount: 0,
          impact: 0,
          name: '',
          perceptionOfChange: '',
          id: '',
          projectId: '',
          employees: '',
          peopleaverage: 0,
          processaverage: 3.999999,
          technologyaverage: 0,
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <OrganisationTooltip
          row={mockCIData[0]}
          switchType="IT Transformation Office"
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
          activeIndex={0}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('High | 4.0')).toBeInTheDocument();
  });

  it('renders technology average base on the new implementation for displaying decimal', () => {
    mockUseChangeImpactsPersona.mockReturnValueOnce({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          ciCount: 0,
          commsCount: 0,
          impact: 0,
          name: '',
          perceptionOfChange: '',
          id: '',
          projectId: '',
          employees: '',
          peopleaverage: 0,
          processaverage: 0,
          technologyaverage: 4.57,
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <OrganisationTooltip
          row={mockCIData[0]}
          switchType="IT Transformation Office"
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
          activeIndex={0}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Very High | 4.6')).toBeInTheDocument();
  });
});
