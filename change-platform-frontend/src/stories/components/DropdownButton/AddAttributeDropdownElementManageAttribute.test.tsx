import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AddAttributeDropdownElementManageAttribute } from 'src/stories/components/DropdownButton/AddAttributeDropdownElementManageAttribute';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import newTypography from 'src/theme/newTypography';

const BASICS = {
  black: '#000000',
  white: '#FFFFFF',
};

// Suppress specific MUI Grid warnings in tests
const originalConsoleError = console.error;

beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation((...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('The prop `lg` of `Grid` can only be used together with the `item` prop.')
    ) {
      return; // Ignore this specific warning
    }
    originalConsoleError(...args); // Log other errors normally
  });
});

afterAll(() => {
  console.error = originalConsoleError; // Restore original console.error after tests
});

// Mock Next.js App Router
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

// Mock functions
const mockHandleApplyAndClose = jest.fn();
const mockSetActiveColumns = jest.fn();
const mockHandleSetDefault = jest.fn();
const mockHandleCancel = jest.fn();
const mockSetIsDeselect = jest.fn();

// Complete theme mock with all required properties
const mockTheme = createTheme({
  palette: {
    cmp: {
      greyShades: {
        200: '#f5f5f5',
      },
    },
    grey: {
      750: '#333333',
    },
  },
  newPalette: {
    neutrals: {
      20: '#d9d9d9',
    },
    alert: {
      50: '#ffcccc',
      40: '#ff9999',
    },
    blue: {
      50: '#cce5ff',
      20: '#99c2ff',
    },
    common: {
      black: BASICS.black,
      white: BASICS.white,
    },
    surface: {
      97: '#F7F7F7',
      96: '#F5F5F5', // Primary/Hover
      95: '#F2F2F2',
      92: '#EBEBEB', // Hover
      90: '#E6E6E6',
      82: '#D1D1D1', // Dark
    },
  },
  newTypography,
  spacing: (value: number) => `${value * 8}px`,
});

// Mock refs for dropdown positioning
const mockTableRef = {
  current: {
    getBoundingClientRect: () => ({ width: 500, x: 100, y: 0, height: 0, toJSON: () => {} }),
  },
} as React.RefObject<HTMLDivElement>;

const mockButtonRef = {
  current: {
    getBoundingClientRect: () => ({ x: 50, y: 0, width: 0, height: 0, toJSON: () => {} }),
  },
} as React.RefObject<HTMLDivElement>;

// Default props for tests
const defaultProps = {
  title: 'Test Title',
  subtitle: 'Test Subtitle',
  checked: ['col1'],
  nameMapping: { col1: 'Column 1', col2: 'Column 2' },
  handleApplyAndClose: mockHandleApplyAndClose,
  handleSetDefault: mockHandleSetDefault,
  setActiveColumns: mockSetActiveColumns,
  handleCancel: mockHandleCancel,
  setIsDeselect: mockSetIsDeselect,
  tableRef: mockTableRef.current,
  buttonRef: mockButtonRef.current,
};

describe('AddAttributeDropdownElementManageAttribute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with given props', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...defaultProps} />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Title')).toBeInTheDocument();
      expect(screen.getByText('Test Subtitle')).toBeInTheDocument();
    });

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
  });

  it('calls setActiveColumns when a checkbox is clicked', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...defaultProps} />
      </ThemeProvider>
    );

    const checkboxes = await screen.findAllByRole('checkbox');
    await waitFor(() => {
      fireEvent.click(checkboxes[1]); // Click the second checkbox (Column 2)
    });

    expect(mockSetActiveColumns).toHaveBeenCalledWith(['col1', 'col2']);
  });

  it('removes column from checked list when unchecked', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...defaultProps} />
      </ThemeProvider>
    );

    const checkboxes = await screen.findAllByRole('checkbox');
    await waitFor(() => {
      fireEvent.click(checkboxes[0]); // Uncheck the first checkbox (Column 1)
    });

    expect(mockSetActiveColumns).toHaveBeenCalledWith([]);
  });

  it('calls handleApplyAndClose when Apply button is clicked', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...defaultProps} />
      </ThemeProvider>
    );

    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: /Apply/i }));
    });

    expect(mockHandleApplyAndClose).toHaveBeenCalledTimes(1);
  });

  it('calls handleCancel when Cancel button is clicked', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...defaultProps} />
      </ThemeProvider>
    );

    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    });

    expect(mockHandleCancel).toHaveBeenCalledTimes(1);
  });

  it('calls handleSetDefault when Set to default button is clicked', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...defaultProps} />
      </ThemeProvider>
    );

    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: /Set to default/i }));
    });

    expect(mockHandleSetDefault).toHaveBeenCalledTimes(1);
  });

  it('calls setIsDeselect when "Select all" is clicked if not all selected', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...defaultProps} />
      </ThemeProvider>
    );

    // When not all are selected, the button should display "Select all"
    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: /Select all/i }));
    });

    expect(mockSetIsDeselect).toHaveBeenCalledWith(false);
  });

  it('does nothing when checkbox for "title" is clicked', async () => {
    // Provide a nameMapping with key 'title'
    const propsWithTitle = {
      ...defaultProps,
      checked: [],
      nameMapping: { title: 'Title', col1: 'Column 1' },
    };

    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...propsWithTitle} />
      </ThemeProvider>
    );

    const checkboxes = await screen.findAllByRole('checkbox');
    // Click the checkbox corresponding to "title"
    await waitFor(() => {
      fireEvent.click(
        checkboxes.find((el) => el.getAttribute('data-activecolumnid') === 'title') || checkboxes[0]
      );
    });
    // setActiveColumns should not be called because of the early return.
    expect(mockSetActiveColumns).not.toHaveBeenCalled();
  });

  it('does nothing when checkbox for "stakeholder" is clicked', async () => {
    // Provide a nameMapping with key 'stakeholder'
    const propsWithStakeholder = {
      ...defaultProps,
      checked: [],
      nameMapping: { stakeholder: 'Stakeholder', col1: 'Column 1' },
    };

    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...propsWithStakeholder} />
      </ThemeProvider>
    );

    const checkboxes = await screen.findAllByRole('checkbox');
    await waitFor(() => {
      fireEvent.click(
        checkboxes.find((el) => el.getAttribute('data-activecolumnid') === 'stakeholder') ||
          checkboxes[0]
      );
    });
    expect(mockSetActiveColumns).not.toHaveBeenCalled();
  });

  it('updates checked state when prop changes', async () => {
    const { rerender } = render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...defaultProps} checked={['col1']} />
      </ThemeProvider>
    );

    let checkboxes = await screen.findAllByRole('checkbox');
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();

    // Update props with a different checked value
    rerender(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...defaultProps} checked={['col2']} />
      </ThemeProvider>
    );

    checkboxes = await screen.findAllByRole('checkbox');
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).toBeChecked();
  });

  it('handles handleDeselect correctly when all columns are selected', async () => {
    // Set checked so that all columns are selected.
    const allSelectedProps = {
      ...defaultProps,
      checked: Object.keys(defaultProps.nameMapping),
      // provide a disabledItem array to see that branch
      disabledItem: ['col1'],
    };

    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...allSelectedProps} />
      </ThemeProvider>
    );

    // The button text should now be "Deselect All"
    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: /Deselect All/i }));
    });

    expect(mockSetActiveColumns).toHaveBeenCalledWith(['col1']);
    expect(mockSetIsDeselect).toHaveBeenCalledWith(true);
  });

  it('handles handleDeselect correctly when not all columns are selected', async () => {
    // Not all columns selected
    const notAllSelectedProps = {
      ...defaultProps,
      checked: ['col1'],
    };

    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...notAllSelectedProps} />
      </ThemeProvider>
    );

    // The button text should now be "Select all"
    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: /Select all/i }));
    });

    // Expect full selection to be sent back
    expect(mockSetActiveColumns).toHaveBeenCalledWith(Object.keys(notAllSelectedProps.nameMapping));
    expect(mockSetIsDeselect).toHaveBeenCalledWith(false);
  });

  it('does not render dropdown content if tableRef is not provided', async () => {
    // Render component without a tableRef (so dropdown adjustment useEffect is skipped)
    const propsWithoutTableRef = { ...defaultProps, tableRef: null };
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElementManageAttribute {...propsWithoutTableRef} />
      </ThemeProvider>
    );

    // Because dropDownAdjustment never becomes true, the dropdown content should not be rendered.
    expect(screen.queryByText('Test Title')).not.toBeInTheDocument();
  });
});
