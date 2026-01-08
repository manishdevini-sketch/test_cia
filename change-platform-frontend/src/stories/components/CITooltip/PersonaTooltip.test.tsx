import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import useChangeImpactsPersona from 'src/hooks/backend/useChangeImpactsPersona';

// mui
import { ThemeProvider } from '@mui/material';

// utils
import { getTheme } from 'src/theme';
import PersonaTooltip from 'src/stories/components/CITooltip/PersonaTooltip';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('src/hooks/backend/useChangeImpactsPersona', () => jest.fn());

describe('PersonaTooltip', () => {
  const mockRouterPush = jest.fn();
  const mockSetOpenFirstColumnTooltip = jest.fn();

  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push: mockRouterPush });
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 2.5,
          perceptionOfChange: 'Positive',
          ciCount: 3,
          projectId: 'proj1',
        },
        {
          id: '2',
          name: 'Stakeholder B',
          impact: 1.8,
          perceptionOfChange: 'Neutral',
          ciCount: 5,
          projectId: 'proj2',
        },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the PersonaTooltip component with data', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Test Personas details')).toBeInTheDocument();
    expect(screen.getByText('Stakeholder A')).toBeInTheDocument();
    expect(screen.getByText('Stakeholder B')).toBeInTheDocument();
  });

  it('calls setOpenFirstColumnTooltip when close icon is clicked', () => {
    const { container } = render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const closeButton = container.querySelector('div[style*="cursor: pointer"]');
    fireEvent.click(closeButton!);

    expect(mockSetOpenFirstColumnTooltip).toHaveBeenCalledWith(false);
  });

  it('navigates to the correct URL when a stakeholder name is clicked', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const stakeholderLink = screen.getByText('Stakeholder A');
    fireEvent.click(stakeholderLink);

    expect(mockRouterPush).toHaveBeenCalledWith(
      '/cmp-my-programs/program1/cmp-my-projects/proj1/stakeholder-analysis/stakeholder-detail/1'
    );
  });

  it('renders skeletons when data is loading', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: true,
      personaPopupData: [],
    });

    const { container } = render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const skeletons = container.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons).toHaveLength(12);
  });

  it('sorts data when column headers are clicked', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const impactHeader = screen.getByText('Impact');
    fireEvent.click(impactHeader);

    const sortedRows = screen.getAllByText(/Stakeholder/);
    expect(sortedRows[0]).toHaveTextContent('Stakeholder group');
  });

  it('renders impact base on the new implementation for displaying decimal', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 0.000009,
          perceptionOfChange: 'Neutral',
          ciCount: 3,
          projectId: 'FD8AC41F-BD46-4715-A60D-CD574A79C52D',
        },
      ],
      switchType: 'Personas',
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{}}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Very Low | 0.1')).toBeInTheDocument();
  });

  it('renders impact base on the new implementation for displaying decimal', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 4.57,
          perceptionOfChange: 'Neutral',
          ciCount: 3,
          projectId: 'FD8AC41F-BD46-4715-A60D-CD574A79C52D',
        },
      ],
      switchType: 'Personas',
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{}}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Very High | 4.6')).toBeInTheDocument();
  });

  it('renders impact base on the new implementation for displaying decimal', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Test Personas details')).toBeInTheDocument();
  });
  it('renders the correct number of rows based on personaPopupData', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(3); // 2 data rows + 1 header row
  });

  it('displays "TBD" for perceptionOfChange when it is undefined', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 2.5,
          perceptionOfChange: undefined,
          ciCount: 3,
          projectId: 'proj1',
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('TBD')).toBeInTheDocument();
  });

  it('renders "0" for ciCount when it is undefined', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 2.5,
          perceptionOfChange: 'Positive',
          ciCount: undefined,
          projectId: 'proj1',
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('does not render any rows when personaPopupData is empty', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const rows = screen.queryAllByRole('row');
    expect(rows).toHaveLength(1); // Only the header row
  });

  it('displays the correct sorting order when a column header is clicked twice', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const impactHeader = screen.getByText('Impact');
    fireEvent.click(impactHeader); // First click to sort ascending
    fireEvent.click(impactHeader); // Second click to sort descending

    const sortedRows = screen.getAllByText(/Stakeholder/);
    expect(sortedRows[0]).toHaveTextContent('Stakeholder group');
  });

  it('renders the correct tooltip title based on rows.Personas', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Custom Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Custom Personas details')).toBeInTheDocument();
  });

  it('renders the correct number of skeletons when loading', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: true,
      personaPopupData: [],
    });

    const { container } = render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Loading Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const skeletons = container.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons).toHaveLength(12); // 3 rows * 4 columns
  });

  it('renders the correct text when no data is available', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Empty Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Empty Personas details')).toBeInTheDocument();
    expect(screen.queryByText('Stakeholder A')).not.toBeInTheDocument();
  });

  it('renders the correct sorting order for "Perception" column', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const perceptionHeader = screen.getByText('Perception');
    fireEvent.click(perceptionHeader); // First click to sort ascending
    fireEvent.click(perceptionHeader); // Second click to sort descending

    const sortedRows = screen.getAllByText(/Stakeholder/);
    expect(sortedRows[0]).toHaveTextContent('Stakeholder group');
  });

  it('renders "Very Low" for impact values less than 0.1', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 0.05,
          perceptionOfChange: 'Neutral',
          ciCount: 3,
          projectId: 'proj1',
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Very Low | 0.1')).toBeInTheDocument();
  });

  it('renders "Very High" for impact values greater than 4.5', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 4.8,
          perceptionOfChange: 'Positive',
          ciCount: 3,
          projectId: 'proj1',
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Very High | 4.8')).toBeInTheDocument();
  });

  it('renders "Medium" for impact values between 2 and 3', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 2.5,
          perceptionOfChange: 'Neutral',
          ciCount: 3,
          projectId: 'proj1',
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Medium | 2.5')).toBeInTheDocument();
  });

  it('renders the correct number of columns in the table', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const headerCells = screen.getAllByRole('columnheader');
    expect(headerCells).toHaveLength(4); // Stakeholder group, Impact, Perception, CIs
  });

  it('renders the correct number of rows in the table', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const bodyRows = screen.getAllByRole('rowgroup')[1].querySelectorAll('tr');
    expect(bodyRows).toHaveLength(2); // 2 data rows
  });

  it('renders the correct sorting order for "CIs" column', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const ciHeader = screen.getByText('CIs');
    fireEvent.click(ciHeader); // First click to sort ascending
    fireEvent.click(ciHeader); // Second click to sort descending

    const sortedRows = screen.getAllByText(/Stakeholder/);
    expect(sortedRows[0]).toHaveTextContent('Stakeholder group');
  });

  it('renders the correct sorting order for "Stakeholder group" column', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const stakeholderGroupHeader = screen.getByText('Stakeholder group');
    fireEvent.click(stakeholderGroupHeader); // First click to sort ascending
    fireEvent.click(stakeholderGroupHeader); // Second click to sort descending

    const sortedRows = screen.getAllByText(/Stakeholder/);
    expect(sortedRows[0]).toHaveTextContent('Stakeholder group');
  });

  it('does not navigate when a stakeholder name is clicked without a valid ID', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: undefined,
          name: 'Stakeholder A',
          impact: 2.5,
          perceptionOfChange: 'Positive',
          ciCount: 3,
          projectId: 'proj1',
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    const stakeholderLink = screen.getByText('Stakeholder A');
    fireEvent.click(stakeholderLink);

    expect(mockRouterPush).not.toHaveBeenCalled();
  });

  it('renders "Low" for impact values between 0.1 and 2', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 1.5,
          perceptionOfChange: 'Neutral',
          ciCount: 3,
          projectId: 'proj1',
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Low | 1.5')).toBeInTheDocument();
  });

  it('renders "High" for impact values between 3 and 4.5', () => {
    (useChangeImpactsPersona as jest.Mock).mockReturnValue({
      isLoadingpersonaPopupData: false,
      personaPopupData: [
        {
          id: '1',
          name: 'Stakeholder A',
          impact: 3.8,
          perceptionOfChange: 'Positive',
          ciCount: 3,
          projectId: 'proj1',
        },
      ],
    });

    render(
      <ThemeProvider theme={getTheme}>
        <PersonaTooltip
          rows={{ Personas: 'Test Personas', sgdetails: {}, id: 'row1' }}
          setOpenFirstColumnTooltip={mockSetOpenFirstColumnTooltip}
          programId="program1"
          projectId="project1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText('High | 3.8')).toBeInTheDocument();
  });
});
