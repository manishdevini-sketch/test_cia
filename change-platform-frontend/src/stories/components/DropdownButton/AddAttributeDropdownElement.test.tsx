import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AddAttributeDropdownElement } from 'src/stories/components/DropdownButton/AddAttributeDropdownElement';
import { createTheme, ThemeProvider } from '@mui/material/styles';

// Suppress the specific MUI Grid warning for tests
const originalConsoleError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('The prop `lg` of `Grid` can only be used together with the `item` prop.')
    ) {
      return;
    }
    originalConsoleError(...args);
  };
});

afterAll(() => {
  console.error = originalConsoleError;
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

// Complete theme mock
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
  newTypography: {
    fontWeightMedium: 500,
  },
  newPalette: {
    common: {
      white: '#ffffff',
    },
    neutrals: {
      10: '#f0f0f0',
      20: '#d9d9d9',
      30: '#c0c0c0',
      40: '#a8a8a8',
      50: '#909090',
      60: '#787878',
      70: '#606060',
      80: '#484848',
      90: '#303030',
      95: '#202020',
      608: '#181818',
    },
    alert: {
      30: '#ffe6e6',
      40: '#ffdddd',
      50: '#ffcccc', // Added missing alert[50]
      70: '#ffb3b3',
      90: '#ff9999',
      100: '#ff8080',
    },
    blue: {
      10: '#e0f7fa',
      20: '#ddeeff',
      30: '#b3e5fc',
      40: '#81d4fa',
      50: '#aabbcc',
      60: '#4fc3f7',
      70: '#29b6f6',
      80: '#03a9f4',
      90: '#0288d1',
      95: '#0277bd',
      96: '#01579b',
    },
  },
  typography: {
    fontFamily: 'Arial, sans-serif',
  },
  spacing: (value: number) => `${value * 8}px`,
});

// Mock refs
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

const mockProps = {
  title: 'Test Title',
  subtitle: 'Test Subtitle',
  checked: ['col1'],
  nameMapping: { col1: 'Column 1', col2: 'Column 2' },
  handleApplyAndClose: mockHandleApplyAndClose,
  setActiveColumns: mockSetActiveColumns,
  tableRef: mockTableRef.current,
  buttonRef: mockButtonRef.current,
};

describe('AddAttributeDropdownElement', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  // fixed typo in test description
  it('calls handleApplyAndClose when Apply and close button is clicked', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElement {...mockProps} />
      </ThemeProvider>
    );

    await waitFor(() => {
      fireEvent.click(screen.getByRole('button', { name: /Apply and close/i }));
    });

    expect(mockHandleApplyAndClose).toHaveBeenCalledTimes(1);
  });
  // fixed typo in test description
  it('renders correctly with given props', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElement {...mockProps} />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Title')).toBeInTheDocument();
      expect(screen.getByText('Test Subtitle')).toBeInTheDocument();
    });

    // Get all checkboxes by role. The first one should be for "Column 1" (checked)
    // and the second for "Column 2" (not checked)
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
  });

  it('calls setActiveColumns when a checkbox is clicked', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElement {...mockProps} />
      </ThemeProvider>
    );

    // Get all checkboxes; click the second one (Column 2).
    const checkboxes = await screen.findAllByRole('checkbox');
    await waitFor(() => {
      fireEvent.click(checkboxes[1]);
    });

    expect(mockSetActiveColumns).toHaveBeenCalledWith(['col1', 'col2']);
  });

  it('removes column from checked list when unchecked', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <AddAttributeDropdownElement {...mockProps} />
      </ThemeProvider>
    );

    // Get all checkboxes and click the first one (Column 1) to uncheck it
    const checkboxes = await screen.findAllByRole('checkbox');
    await waitFor(() => {
      fireEvent.click(checkboxes[0]);
    });

    expect(mockSetActiveColumns).toHaveBeenCalledWith([]);
  });
});
