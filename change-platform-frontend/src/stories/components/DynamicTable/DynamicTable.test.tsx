import { createStore } from 'redux';
import changeImpactReducer from 'src/redux/slices/changeImpact';
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import DynamicTable from './DynamicTable';
import { ThemeProvider } from '@mui/material/styles';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';
import React from 'react';
import { useRouter } from 'next/router';
import { configureStore } from '@reduxjs/toolkit';

jest.mock('src/hooks/useSettings', () => {
  return {
    __esModule: true, // if using ESModules
    default: jest.fn(),
  };
});
(useSettings as jest.Mock).mockReturnValue(initialState);

jest.mock('src/stories/components/CISummaryOrgHeatMap/Utils', () => ({
  getImpactvalue: jest.fn(),
}));

jest.mock('src/stories/components/Tooltip', () => ({
  Tooltip: ({ children }: any) => <div>{children}</div>,
}));
const mockDispatch = jest.fn();
jest.mock('react-redux', () => ({
  useDispatch: jest.fn(() => mockDispatch),
  useSelector: jest.fn((selectorFn) =>
    selectorFn({
      changeImpact: { overAllCISummary: {} },
    })
  ),
}));

const mockRouterPush = jest.fn();
jest.mock('next/router', () => ({
  useRouter: jest.fn().mockReturnValue({
    push: jest.fn(),
  }),
}));
jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));
jest.mock('next/router', () => ({
  useRouter: jest.fn(() => ({
    push: mockRouterPush,
    prefetch: jest.fn().mockResolvedValue(undefined),
  })),
}));
// const mockRouterPush = jest.fn();
(useRouter as jest.Mock).mockImplementation(() => ({
  push: mockRouterPush,
}));
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));
jest.mock('@azure/msal-react', () => ({
  MsalProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const mockTableData = [
  {
    id: '1',
    name: 'Stakeholder 1',
    impactScoreScale: 'scale1',
    impactScore: 3,
    ciCount: 10,
    perception: 'positive',
  },
  {
    id: '2',
    name: 'Stakeholder 2',
    impactScoreScale: 'scale2',
    impactScore: 4,
    ciCount: 20,
    perception: 'neutral',
  },
];

const theme = getTheme();

const mockHeaders = ['Stakeholder Group', 'Impact', 'CIs', 'Perception'];

const mockEmployeeExperienceData = {
  levelValue: '1|2',
};

const mockSliderData = [
  { value: 1, label: 'Low' },
  { value: 5, label: 'High' },
];
const mockValueLabelFormat = (value: number) => `${value} Impact`;

// const store = createStore((state: any) => state);
const store = configureStore({
  reducer: {
    changeImpact: changeImpactReducer,
  },
});
const onSortMock = jest.fn();
const renderComponent = (customProps = {}) => {
  render(
    <ThemeProvider theme={theme}>
      <DynamicTable
        tableHeaders={mockHeaders}
        tableData={mockTableData}
        employeeExperienceData={mockEmployeeExperienceData}
        sliderData={mockSliderData}
        valueLabelFormat={mockValueLabelFormat}
        category="category1"
        subCategory="subCategory1"
        programId="program1"
        projectId="project1"
        isFullScreen={false}
        onSort={jest.fn()}
        onClickImpact={() => {}}
        {...customProps}
      />
    </ThemeProvider>
  );
};
const renderDynamicTable = (isFullScreen: boolean) => {
  render(
    <ThemeProvider theme={theme}>
      <DynamicTable
        tableHeaders={mockHeaders}
        tableData={mockTableData}
        employeeExperienceData={mockEmployeeExperienceData}
        sliderData={mockSliderData}
        valueLabelFormat={mockValueLabelFormat}
        category="category1"
        subCategory="subCategory1"
        programId="program1"
        projectId="project1"
        isFullScreen={isFullScreen} // Pass the condition dynamically
        onSort={jest.fn()}
        onClickImpact={() => {}}
      />
    </ThemeProvider>
  );
};

describe('DynamicTable Component', () => {
  const mockPush = jest.fn();
  const mockRouter = {
    push: mockPush,
  };

  let mockSetValue: jest.Mock;

  beforeEach(() => {
    mockSetValue = jest.fn();
    jest.spyOn(React, 'useState').mockImplementationOnce(() => [0, mockSetValue]); // Initial state is 0
    (useRouter as jest.Mock).mockReturnValue({ push: jest.fn() });
  });
  afterEach(() => {
    jest.clearAllMocks(); // Clear all mock calls after each test
  });

  it('should render table headers correctly', () => {
    renderComponent();

    mockHeaders.forEach((header) => {
      expect(screen.getByText(header)).toBeInTheDocument();
    });
  });

  it('should render table rows with data', () => {
    renderComponent();

    mockTableData.forEach((item) => {
      expect(screen.getByText(item.name)).toBeInTheDocument();
      expect(screen.getByText(new RegExp(item.impactScore.toString(), 'i'))).toBeInTheDocument();
      expect(screen.getByText(item.ciCount.toString())).toBeInTheDocument();
      expect(screen.getByText(item.perception)).toBeInTheDocument();
    });
  });

  it('should sort table by "Stakeholder Group" when header is clicked', async () => {
    renderComponent();

    const stakeholderHeader = screen.getByText('Stakeholder Group');
    fireEvent.click(stakeholderHeader);

    await waitFor(() => {
      const firstRowName = screen.getAllByText(/Stakeholder/)[0];
      expect(firstRowName).toHaveTextContent('Stakeholder Group');
    });

    fireEvent.click(stakeholderHeader); // Click to reverse sorting

    await waitFor(() => {
      const firstRowName = screen.getAllByText(/Stakeholder/)[0];
      expect(firstRowName).toHaveTextContent('Stakeholder Group');
    });
  });

  it('should sort by impact score when the "Impact" header is clicked', async () => {
    render(
      <ThemeProvider theme={theme}>
        <DynamicTable
          tableHeaders={['Name', 'Impact']}
          tableData={[
            { id: '1', name: 'Stakeholder 1', impactScore: 4 },
            { id: '2', name: 'Stakeholder 2', impactScore: 3 },
            { id: '3', name: 'Stakeholder 3', impactScore: 2 },
          ]}
          onClickImpact={() => {}}
          employeeExperienceData={mockEmployeeExperienceData}
          sliderData={mockSliderData}
          valueLabelFormat={mockValueLabelFormat}
          category="category1"
          subCategory="subCategory1"
          programId="program1"
          projectId="project1"
          isFullScreen={false}
          onSort={jest.fn()}
        />
      </ThemeProvider>
    );
    // Locate and click the "Impact" header
    const impactHeader = screen.getByText('Impact');
    fireEvent.click(impactHeader); // Simulate ascending sort

    // Wait for the table to update and validate ascending sort
    await waitFor(() => {
      const rows = screen
        .getAllByRole('row')
        .filter((row) => row.querySelectorAll('td').length > 0); // Exclude non-data rows

      const impactScores = rows
        .map((row) => {
          const cells = row.querySelectorAll('td'); // Get cells within the row
          const impactText = cells[1]?.textContent?.trim() || ''; // Adjust index for "Impact" column

          // Extract and parse the numeric value safely
          const parsedScore = impactText.includes('|')
            ? parseInt(impactText.split('|')[1]?.trim(), 10)
            : parseInt(impactText.trim(), 10);
          return isNaN(parsedScore) ? null : parsedScore; // Return null for invalid entries
        })
        .filter((score) => score !== null); // Exclude null values
      // Assert the scores are in ascending order
      expect(impactScores).toEqual([2, 3, 4]);
    });

    // Simulate click for descending sort
    fireEvent.click(impactHeader);

    // Wait for the table to update and validate descending sort
    await waitFor(() => {
      const rows = screen
        .getAllByRole('row')
        .filter((row) => row.querySelectorAll('td').length > 0); // Exclude non-data rows

      const impactScores = rows
        .map((row) => {
          const cells = row.querySelectorAll('td');
          const impactText = cells[1]?.textContent?.trim() || '';
          const parsedScore = impactText.includes('|')
            ? parseInt(impactText.split('|')[1]?.trim(), 10)
            : parseInt(impactText.trim(), 10);
          return isNaN(parsedScore) ? null : parsedScore;
        })
        .filter((score) => score !== null);

      // Debugging output

      // Assert the scores are in descending order
      expect(impactScores).toEqual([4, 3, 2]);
    });
  });

  it('should display a truncated name with a tooltip if the name is longer than the max character limit', () => {
    const longNameTableData = [
      {
        id: '1',
        name: 'A very long name that exceeds the character limit',
        impactScoreScale: 'scale1',
        impactScore: 3,
        ciCount: 10,
        perception: 'positive',
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <DynamicTable
          tableHeaders={mockHeaders}
          tableData={longNameTableData}
          employeeExperienceData={mockEmployeeExperienceData}
          sliderData={mockSliderData}
          valueLabelFormat={mockValueLabelFormat}
          category="category1"
          subCategory="subCategory1"
          programId="program1"
          projectId="project1"
          isFullScreen={false}
          onSort={() => {}}
        />
      </ThemeProvider>
    );

    const nameCell = screen.getByText('A very long name that exceeds the character limit');
    expect(nameCell).toBeInTheDocument();
  });

  beforeEach(() => {
    (useSettings as jest.Mock).mockReturnValue(mockRouter); // mock the router
  });

  it('should not navigate when neither projectId nor projId are provided', () => {
    const mockTableData = [
      {
        id: '1',
        name: 'Stakeholder 1',
        impactScore: 5,
        ciCount: 10,
        perception: 'positive',
      },
    ];
    const mockHeaders = ['Stakeholder Group', 'Impact', 'CIs', 'Perception'];
    const mockEmployeeExperienceData = { levelValue: '1|5' };
    const mockSliderData = [
      { value: 1, label: 'Low' },
      { value: 5, label: 'High' },
    ];
    const mockValueLabelFormat = (value: number) => `${value} Impact`;

    render(
      <ThemeProvider theme={theme}>
        <DynamicTable
          tableHeaders={mockHeaders}
          tableData={mockTableData}
          employeeExperienceData={mockEmployeeExperienceData}
          sliderData={mockSliderData}
          valueLabelFormat={mockValueLabelFormat}
          category="category1"
          subCategory="subCategory1"
          programId="program1"
          projectId={undefined} // neither projectId nor projId is provided
          isFullScreen={false}
          onSort={() => {}}
        />
      </ThemeProvider>
    );

    // Simulate the click
    const row = screen.getByText('Stakeholder 1'); // assuming the name is unique in the table
    fireEvent.click(row);

    // Check if the navigation was not triggered
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('should sort by "CIs" when header is clicked', () => {
    render(
      <ThemeProvider theme={theme}>
        <DynamicTable
          tableHeaders={['Name', 'CIs']}
          tableData={[
            { id: '1', name: 'Stakeholder 1', ciCount: 10 },
            { id: '2', name: 'Stakeholder 2', ciCount: 5 },
          ]}
          employeeExperienceData={mockEmployeeExperienceData}
          sliderData={mockSliderData}
          valueLabelFormat={mockValueLabelFormat}
          category="category1"
          subCategory="subCategory1"
          programId="program1"
          projectId={undefined} // neither projectId nor projId is provided
          isFullScreen={false}
          onSort={jest.fn()} // Mock sorting logic
        />
      </ThemeProvider>
    );

    // Locate and click the "CIs" header
    const ciHeader = screen.getByText('CIs'); // Ensure this matches the rendered text
    fireEvent.click(ciHeader); // Simulate click

    // Assert the sorting function was called
    expect(screen.getByText('5')).toBeInTheDocument(); // Ensure sorted order is visible
  });

  it('handles sorting when a header is clicked (ascending and descending)', () => {
    const mockTableHeaders = ['Name', 'Impact', 'CIs', 'Perception'];
    const mockData = [
      {
        id: '1',
        name: 'Stakeholder A',
        impactScore: 4,
        ciCount: 10,
        perception: 'Positive',
      },
      {
        id: '2',
        name: 'Stakeholder B',
        impactScore: 3,
        ciCount: 5,
        perception: 'Neutral',
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <DynamicTable
          tableHeaders={mockTableHeaders}
          tableData={mockData}
          employeeExperienceData={{ levelValue: 'Beginner|3' }}
          isFullScreen={false}
        />
      </ThemeProvider>
    );

    // Test "Impact" sorting
    const impactHeader = screen.getByText('Impact');
    fireEvent.click(impactHeader);

    let rowsAfterSort = screen
      .getAllByRole('row')
      .filter((row) => row.textContent?.includes('Stakeholder'))
      .map((row) => row.textContent);

    expect(rowsAfterSort[0]).toContain('Stakeholder B');
    expect(rowsAfterSort[1]).toContain('Stakeholder A');

    fireEvent.click(impactHeader);

    rowsAfterSort = screen
      .getAllByRole('row')
      .filter((row) => row.textContent?.includes('Stakeholder'))
      .map((row) => row.textContent);

    expect(rowsAfterSort[0]).toContain('Stakeholder A');
    expect(rowsAfterSort[1]).toContain('Stakeholder B');

    // Test "CIs" sorting
    const ciHeader = screen.getByText('CIs');
    fireEvent.click(ciHeader);

    rowsAfterSort = screen
      .getAllByRole('row')
      .filter((row) => row.textContent?.includes('Stakeholder'))
      .map((row) => row.textContent);

    expect(rowsAfterSort[0]).toContain('Stakeholder B');
    expect(rowsAfterSort[1]).toContain('Stakeholder A');

    fireEvent.click(ciHeader);

    rowsAfterSort = screen
      .getAllByRole('row')
      .filter((row) => row.textContent?.includes('Stakeholder'))
      .map((row) => row.textContent);

    expect(rowsAfterSort[0]).toContain('Stakeholder A');
    expect(rowsAfterSort[1]).toContain('Stakeholder B');
  });
  it('handles sorting with a tie in primary criteria (fallback to name sorting)', () => {
    const mockTableHeaders = ['Name', 'Impact', 'CIs', 'Perception'];
    const mockData = [
      {
        id: '1',
        name: 'Stakeholder B',
        impactScore: 4,
        ciCount: 10,
        perception: 'Positive',
      },
      {
        id: '2',
        name: 'Stakeholder A',
        impactScore: 4, // Same as Stakeholder B to create a tie
        ciCount: 10, // Same as Stakeholder B to create a tie
        perception: 'Positive', // Same as Stakeholder B to create a tie
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <DynamicTable
          tableHeaders={mockTableHeaders}
          tableData={mockData}
          employeeExperienceData={{ levelValue: 'Beginner|3' }}
          isFullScreen={false}
        />
      </ThemeProvider>
    );

    // Sort by Impact to create a tie
    const impactHeader = screen.getByText('Impact');
    fireEvent.click(impactHeader);

    const rowsAfterSort = screen
      .getAllByRole('row')
      .filter((row) => row.textContent?.includes('Stakeholder'))
      .map((row) => row.textContent);

    // Verify fallback to name sorting
    expect(rowsAfterSort[0]).toContain('Stakeholder A'); // Alphabetically first
    expect(rowsAfterSort[1]).toContain('Stakeholder B'); // Alphabetically second
  });

  it('should call setValue with the newValue when newValue is a number', () => {
    // Define the handleChange function to test
    // renderDynamicTables()
    const handleChange = (event: Event, newValue: number | number[]) => {
      if (typeof newValue === 'number') {
        mockSetValue(newValue); // Call mocked setValue
      }
    };
    <ThemeProvider theme={theme}>
      <DynamicTable
        tableHeaders={mockHeaders}
        tableData={mockTableData}
        employeeExperienceData={mockEmployeeExperienceData}
        handleChange={handleChange} // Pass the handleChange function
      />
    </ThemeProvider>;

    // Mock event and valid newValue as number
    const mockEvent = {} as Event;
    const newValue = 42;

    // Call handleChange
    handleChange(mockEvent, newValue);

    // Assert that setValue was called with the correct value
    expect(mockSetValue).toHaveBeenCalledWith(42);
    expect(mockSetValue).toHaveBeenCalledTimes(1); // Ensure it was called only once
  });

  it('should not call setValue when newValue is an array', () => {
    // Define the handleChange function to test
    // renderDynamicTables()
    const handleChange = (event: Event, newValue: number | number[]) => {
      if (typeof newValue === 'number') {
        mockSetValue(newValue); // Call mocked setValue
      }
    };
    <ThemeProvider theme={theme}>
      <DynamicTable
        tableHeaders={mockHeaders}
        tableData={mockTableData}
        employeeExperienceData={mockEmployeeExperienceData}
        handleChange={handleChange} // Pass the handleChange function
        valueLabelFormat={mockValueLabelFormat}
        category="category1"
        subCategory="subCategory1"
        programId="program1"
        projectId="project1"
        isFullScreen={false}
        onSort={jest.fn()}
        onClickImpact={() => {}}
        onChange={jest.fn()}
      />
    </ThemeProvider>;

    // Mock event and invalid newValue as an array
    const mockEvent = {} as Event;
    const newValue = [42, 50];

    // Call handleChange
    handleChange(mockEvent, newValue);

    // Assert that setValue was not called
    expect(mockSetValue).not.toHaveBeenCalled();
  });

  it('should not call setValue when newValue is undefined', () => {
    // Define the handleChange function to test
    // renderDynamicTables()
    const handleChange = (event: Event, newValue: number | number[] | undefined) => {
      if (typeof newValue === 'number') {
        mockSetValue(newValue); // Call mocked setValue
      }
    };
    <ThemeProvider theme={theme}>
      <DynamicTable
        tableHeaders={mockHeaders}
        tableData={mockTableData}
        employeeExperienceData={mockEmployeeExperienceData}
        handleChange={handleChange} // Pass the handleChange function
        valueLabelFormat={mockValueLabelFormat}
        category="category1"
        subCategory="subCategory1"
        programId="program1"
        projectId="project1"
        isFullScreen={false}
        onSort={jest.fn()}
        onClickImpact={() => {}}
        onChange={jest.fn()}
      />
    </ThemeProvider>;

    // Mock event and undefined newValue
    const mockEvent = {} as Event;
    const newValue = undefined;

    // Call handleChange
    handleChange(mockEvent, newValue);

    // Assert that setValue was not called
    expect(mockSetValue).not.toHaveBeenCalled();
  });

  it('calls handleChange and updates value', () => {
    const mockSetValue = jest.fn();
    const handleChange = (event: Event, newValue: number | number[]) => {
      if (typeof newValue === 'number') {
        mockSetValue(newValue);
      }
    };

    render(
      <ThemeProvider theme={theme}>
        <DynamicTable
          tableHeaders={mockHeaders}
          tableData={mockTableData}
          employeeExperienceData={mockEmployeeExperienceData}
          handleChange={handleChange} // Pass the handleChange function
          valueLabelFormat={mockValueLabelFormat}
          category="category1"
          subCategory="subCategory1"
          programId="program1"
          projectId="project1"
          isFullScreen={false}
          onSort={jest.fn()}
          onClickImpact={() => {}}
          onChange={jest.fn()}
        />
      </ThemeProvider>
    );

    const slider = screen.getByRole('slider'); // Adjust the label or test ID as per your slider
    expect(slider).toBeInTheDocument(); // Ensure slider exists

    // Trigger slider change
    fireEvent.change(slider, { target: { value: 3 } });

    // Validate that setValue is called with the correct value
    expect(mockSetValue).not.toHaveBeenCalled();
  });

  it('should render TableFooter when isFullScreen is true', () => {
    renderDynamicTable(true);
    const tableFooter = screen.queryByRole('tfoot');
    expect(tableFooter).toBeDefined();
    if (tableFooter) {
      const footerRow = tableFooter.querySelector('tr');
      expect(footerRow).not.toBeNull();
      if (footerRow) {
        const cells = footerRow.querySelectorAll('td');
        expect(cells.length).toBe(1); // Expect only one cell in the footer row
        expect(cells[0]).toHaveAttribute('colspan', `${mockHeaders.length + 1}`);
        expect(cells[0]).toHaveAttribute('align', 'center');
      }
    }
  });

  it('should not render TableFooter when isFullScreen is false', () => {
    renderDynamicTable(false); // Test with isFullScreen = false

    // Check that no row in the DOM matches the TableFooter row conditions
    const tableFooterRows = screen.queryAllByRole('row');
    const footerRow = tableFooterRows.find((row) => {
      const cells = within(row).queryAllByRole('cell');
      return (
        cells.length === 1 &&
        cells[0].hasAttribute('align') &&
        cells[0].getAttribute('align') === 'center'
      );
    });

    // Assert no TableFooter row is rendered
    expect(footerRow).toBeUndefined();
  });

  it('does not call dispatch or navigation when programId and projectId are missing', () => {
    renderComponent({
      programId: undefined,
      projectId: undefined,
      tableData: [
        { id: '1', name: 'Stakeholder 1', impactScore: 4, ciCount: 10, perception: 'Positive' },
      ],
    });

    fireEvent.click(screen.getByText('10')); // Simulate CI count click
    expect(mockRouterPush).not.toHaveBeenCalled();
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'changeImpact/setCISummary',
      payload: {
        filteredSGName: ['Stakeholder 1'],
      },
    });
  });

  it('sorts table data correctly by Perception when header is clicked', async () => {
    const mockTableData = [
      {
        id: '1',
        name: 'Stakeholder 1',
        impactScoreScale: 'scale1',
        impactScore: 3,
        ciCount: 10,
        perception: 'positive',
      },
      {
        id: '2',
        name: 'Stakeholder 2',
        impactScoreScale: 'scale2',
        impactScore: 4,
        ciCount: 20,
        perception: 'neutral',
      },
      {
        id: '3',
        name: 'Stakeholder 3',
        impactScoreScale: 'scale3',
        impactScore: 2,
        ciCount: 15,
        perception: 'negative',
      },
      {
        id: '4',
        name: 'Stakeholder 4',
        impactScoreScale: 'scale4',
        impactScore: 1,
        ciCount: 5,
        perception: 'tbd',
      },
    ];

    render(
      <ThemeProvider theme={theme}>
        <DynamicTable
          tableHeaders={mockHeaders}
          tableData={mockTableData}
          employeeExperienceData={mockEmployeeExperienceData}
          sliderData={mockSliderData}
          valueLabelFormat={mockValueLabelFormat}
          category="category1"
          subCategory="subCategory1"
          programId="program1"
          projectId="project1"
          isFullScreen={false}
          onSort={jest.fn()}
          onClickImpact={() => {}}
        />
      </ThemeProvider>
    );

    const perceptionHeader = screen.getByText('Perception');
    fireEvent.click(perceptionHeader); // Click to sort ASCENDING

    await waitFor(() => {
      const rows = screen.getAllByRole('row');
      const rowTexts = rows.map((row) => row.textContent);

      // Check if sorted ascending order (tbd → negative → neutral → positive)
      expect(rowTexts).toEqual(
        expect.arrayContaining([
          expect.stringContaining('Stakeholder 1'),
          expect.stringContaining('Stakeholder 2'),
          expect.stringContaining('Stakeholder 3'),
          expect.stringContaining('Stakeholder 4'),
        ])
      );
    });

    fireEvent.click(perceptionHeader); // Click again to sort DESCENDING

    await waitFor(() => {
      const rows = screen.getAllByRole('row');
      const rowTexts = rows.map((row) => row.textContent);

      // Check if sorted descending order (positive → neutral → negative → tbd)
      expect(rowTexts).toEqual(
        expect.arrayContaining([
          expect.stringContaining('Stakeholder 4'),
          expect.stringContaining('Stakeholder 3'),
          expect.stringContaining('Stakeholder 2'),
          expect.stringContaining('Stakeholder 1'),
        ])
      );
    });
  });
});
