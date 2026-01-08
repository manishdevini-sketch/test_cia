import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CIStakeholderPerceptionGraphFilter from './CIStakeholderPerceptionGraphFilter';
import { TabActiveLevel } from 'src/constants/changeImpact';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { LevelType } from 'src/@types/global';

jest.mock('src/@types/organizationFilters', () => ({
  GraphName: {
    CIPerception: 'CIPerception',
  },
  setupDataPayload: jest.fn(() => ({
    programId: 'program-123',
    level: 'PROGRAM',
    stakeholderGroupAtRiskId: null,
  })),
}));

// Mock dependencies
jest.mock('src/stories/components/CIStakeholderPerception', () => ({
  CIStakeholderPerceptionGraph: ({
    chartData,
    showNoData,
    filters,
    onFilterChange,
    activefilterIndex,
  }) => (
    <div data-testid="mock-perception-graph">
      <div>Labels: {chartData.labels.join(', ')}</div>
      <div>Series Count: {chartData.series.length}</div>
      {showNoData && <div>No Data</div>}
      {filters && (
        <div data-testid="filters">
          {filters.map((filter, index) => (
            <button
              key={filter}
              onClick={() => onFilterChange(index)}
              data-testid={`filter-${index}`}
              data-active={activefilterIndex === index}
            >
              {filter}
            </button>
          ))}
        </div>
      )}
    </div>
  ),
}));

jest.mock('@/stories/components/Card', () => ({
  OverallCIRecommendation: ({ programId, projectId }) => (
    <div data-testid="mock-recommendation">
      <div>Program ID: {programId}</div>
      <div>Project ID: {projectId}</div>
    </div>
  ),
}));

jest.mock(
  '@/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollections',
  () => ({
    __esModule: true,
    default: ({ sectionName, postToServer, setShowNoData, setActiveLevel }) => (
      <div data-testid="mock-filter-dropdown">
        <button onClick={() => postToServer({ filterData: 'test' })} data-testid="apply-filter">
          Apply Filter
        </button>
        <button onClick={() => setShowNoData(true)} data-testid="set-no-data">
          Set No Data
        </button>
        <button onClick={() => setActiveLevel('level3')} data-testid="set-level3">
          Set Level 3
        </button>
        <button onClick={() => setActiveLevel('level2')} data-testid="set-level2">
          Set Level 2
        </button>
      </div>
    ),
  })
);

jest.mock('@/stories/components/NoDataMessage', () => ({
  NoDataMessage: ({ programId, content }) => (
    <div data-testid="mock-no-data-message">
      <div>Program ID: {programId}</div>
      <div>Content: {content}</div>
    </div>
  ),
}));

jest.mock('@/stories/components/SkeletonLoading', () => ({
  SkeletonLoading: ({ children }) => <div data-testid="mock-skeleton">{children}</div>,
  SkeletonLoadingType: {
    SECTION_TITLE: 'SECTION_TITLE',
    GRAPH: 'GRAPH',
  },
}));
const mockCIStakeholderGroupPerception = {
  level3: [
    { name: 'Group A', positiveCount: 10, neutralCount: 5, negativeCount: 2 },
    { name: 'Group B', positiveCount: 8, neutralCount: 7, negativeCount: 3 },
  ],
  level2: [
    { name: 'Level 2 Group A', positiveCount: 15, neutralCount: 10, negativeCount: 5 },
    { name: 'Level 2 Group B', positiveCount: 12, neutralCount: 8, negativeCount: 4 },
  ],
  level4: [
    { name: 'Project Group A', positiveCount: 7, neutralCount: 3, negativeCount: 1 },
    { name: 'Project Group B', positiveCount: 5, neutralCount: 4, negativeCount: 2 },
  ],
};

const mockUseProgramChangeImpacts = jest.fn().mockImplementation(() => ({
  ciStakeholderGroupPerception: mockCIStakeholderGroupPerception,
}));

jest.mock('src/hooks/backend/useProgramChangeImpacts', () => ({
  __esModule: true,
  default: (programId, projectId, payload) =>
    mockUseProgramChangeImpacts(programId, projectId, payload),
}));

jest.mock('src/_cmp_static', () => ({
  perceptionColors: [
    { name: 'Positive', color: '#4CAF50' },
    { name: 'Neutral', color: '#2196F3' },
    { name: 'Negative', color: '#F44336' },
  ],
  ciPerceptionData: {
    altTextChangeImpactPerception: 'Chart showing stakeholder perception',
  },
  overallPerceptionRecommendationData: {
    title: 'Recommendations',
    icon: 'icon',
    iconColor: '#000',
    buttonTitle: 'View Recommendations',
    recommendation: 'Sample recommendation text',
    altText: 'Recommendations for stakeholder perception',
  },
  fadeInTimeout: 300,
  noDataMessageChangeImpactContent: {
    perception: 'No perception data available',
  },
}));

describe('CIStakeholderPerceptionGraphFilter', () => {
  // Create mock store
  const mockStore = configureStore([]);
  const initialState = {
    communication: {
      stakeholderGroupAtRisk: null,
    },
  };
  let store;

  const theme = createTheme({
    newPalette: {
      surface: { 96: '#f5f5f5' },
      neutrals: { 30: '#cccccc', 80: '#555555' },
    },
    newTypography: {
      graph: {
        label: {
          axis: { s: { fontSize: '12px' } },
        },
      },
    },
    spacing: (factor) => `${factor * 8}px`,
  } as any);

  const mockOrganizationOptions = {
    stakeholders: [
      { id: 'stakeholder1', name: 'Stakeholder 1', level: 1 },
      { id: 'stakeholder2', name: 'Stakeholder 2', level: 2 },
    ],
    bph: [
      { id: 'bph1', name: 'BPH 1', level: 1 },
      { id: 'bph2', name: 'BPH 2', level: 2 },
    ],
    locations: [
      { id: 'location1', name: 'Location 1', level: 1 },
      { id: 'location2', name: 'Location 2', level: 2 },
    ],
    workstreams: [
      { id: 'workstream1', name: 'Workstream 1', level: 1 },
      { id: 'workstream2', name: 'Workstream 2', level: 2 },
    ],
    workstreamMapping: [],
    bphMapping: [],
    locationMapping: [],
  };

  const defaultProps = {
    programId: 'program-123',
    rowGap: 2,
    organizationOptions: mockOrganizationOptions,
    isLoading: false,
    isFilterLoading: false,
    levelList: [
      { name: 'Level 3', level: TabActiveLevel.Level3 },
      { name: 'Level 2', level: TabActiveLevel.Level2 },
    ],
    activeLevel: TabActiveLevel.Level3,
  };

  beforeEach(() => {
    store = mockStore(initialState);
    mockUseProgramChangeImpacts.mockReturnValue({
      ciStakeholderGroupPerception: mockCIStakeholderGroupPerception,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = (props = {}) => {
    return render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <CIStakeholderPerceptionGraphFilter {...defaultProps} {...props} />
        </ThemeProvider>
      </Provider>
    );
  };

  it('renders the component with filters and graph', () => {
    renderComponent();

    expect(screen.getByTestId('mock-filter-dropdown')).toBeInTheDocument();
    expect(screen.getByTestId('mock-perception-graph')).toBeInTheDocument();
    expect(screen.getByTestId('mock-recommendation')).toBeInTheDocument();
  });

  it('handles filter changes correctly', () => {
    renderComponent();

    const applyFilterButton = screen.getByTestId('apply-filter');
    fireEvent.click(applyFilterButton);

    expect(screen.getByTestId('mock-perception-graph')).toBeInTheDocument();
  });

  it('shows no data message when setShowNoData is called', () => {
    renderComponent();

    const setNoDataButton = screen.getByTestId('set-no-data');
    fireEvent.click(setNoDataButton);

    expect(screen.getByText('No Data')).toBeInTheDocument();
  });

  it('shows loading skeleton when isLoading is true', () => {
    renderComponent({ isLoading: true });

    expect(screen.getAllByTestId('mock-skeleton')).toHaveLength(2);
    expect(screen.queryByTestId('mock-perception-graph')).not.toBeInTheDocument();
  });

  it('shows loading skeleton when isFilterLoading is true', () => {
    renderComponent({ isFilterLoading: true });

    expect(screen.getAllByTestId('mock-skeleton')).toHaveLength(2);
    expect(screen.queryByText('Apply Filter')).not.toBeInTheDocument();
  });

  it('handles undefined levelList prop correctly', () => {
    renderComponent({ levelList: undefined });

    expect(screen.getByTestId('mock-perception-graph')).toBeInTheDocument();
    expect(screen.queryByTestId('filters')).not.toBeInTheDocument();
  });

  it('uses correct program/project level in the overall recommendation', () => {
    renderComponent({ projectId: 'project-123' });

    const recommendation = screen.getByTestId('mock-recommendation');
    expect(recommendation).toBeInTheDocument();

    expect(screen.getByText('Program ID: program-123')).toBeInTheDocument();
    expect(screen.getByText('Project ID: project-123')).toBeInTheDocument();
  });

  it('ignores filter changes when levelList is undefined', () => {
    // First render with levelList
    const { unmount } = renderComponent();

    // Then re-render without levelList
    unmount();
    renderComponent({ levelList: undefined });

    // Try to call filter change but it should be ignored (no error should occur)
    const manualFilterChange = () => {
      // Get access to the onFilterChange prop of the mock perception graph
      const mockGraph = screen.getByTestId('mock-perception-graph');

      // No error should occur even though levelList is undefined
      expect(() => {
        // Simulate filter change
        fireEvent.click(mockGraph);
      }).not.toThrow();

      // The component should still be rendered
      expect(mockGraph).toBeInTheDocument();
    };

    expect(manualFilterChange).not.toThrow();
  });
});
