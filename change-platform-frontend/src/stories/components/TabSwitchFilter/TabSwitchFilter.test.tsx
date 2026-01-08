// TabSwitchFilter.test.tsx
// react
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// components
import { getTheme } from 'src/theme';

// mui
import { ThemeProvider } from '@mui/material/styles';

// contexts
import { SettingsProvider } from 'src/contexts/SettingsContext';
import {
  TabSwitchFilter,
  TabSwitchFilterProps,
} from 'src/stories/components/TabSwitchFilter/TabSwitchFilter';

// Mock Material-UI components
jest.mock('@mui/material', () => ({
  ...jest.requireActual('@mui/material'),
  Typography: ({ children, sx, variant, ...props }) => (
    <span
      data-testid="typography"
      style={{ ...sx, ...(variant === 'filterButtonText' ? { fontSize: '14px' } : {}) }}
      {...props}
    >
      {children}
    </span>
  ),
  Box: ({ children, sx, onClick, ...props }) => (
    <div
      data-testid="box"
      style={sx}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.(e)}
      role="button"
      tabIndex={0}
      {...props}
    >
      {children}
    </div>
  ),
}));

// Mock getTheme to resolve theme-related error
jest.mock('src/theme', () => ({
  getTheme: jest.fn(() => ({
    palette: {
      primary: { main: '#1976d2' },
      grey: { 30: '#d3d3d3', 70: '#696969', 90: '#333333' },
      common: { white: '#fff', black: '#000' },
    },
    newPalette: {
      primary: { main: '#1976d2' },
      common: { white: '#fff', black: '#000' },
      action: { focus: '#1976d2' },
      grey: { 30: '#d3d3d3', 70: '#696969', 90: '#333333' },
    },
    newTypography: {
      label: {
        medium: { s: { fontSize: '14px', fontWeight: 500 } },
      },
    },
    spacing: (value) => `${value * 8}px`,
    applyStyles: jest.fn(() => ({})),
  })),
}));

// Sample filter options for testing
const mockFilterOptions = [
  { label: 'option1', displayName: 'Option 1' },
  { label: 'option2', displayName: 'Option 2' },
];

// Sample filter array for testing
const mockFilterArray = [{ label: 'option1' }, { label: 'option1' }, { label: 'option2' }];

// Default props
const defaultProps: TabSwitchFilterProps = {
  options: mockFilterOptions,
  selectedIndex: 0,
  onSelectIndex: jest.fn(),
  hasDivider: true,
  isDisabled: false,
  numMatchingItems: [2, 1],
};

describe('TabSwitchFilter', () => {
  // Store original console.error
  const originalConsoleError = console.error;

  // Suppress &:focus-visible warning
  beforeAll(() => {
    jest.spyOn(console, 'error').mockImplementation((message) => {
      const messageStr = typeof message === 'string' ? message : String(message);
      if (!messageStr.includes('Unsupported style property &:focus-visible')) {
        originalConsoleError(message); // Call original instead of mocked
      }
    });
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Checks if the filter container renders correctly
  it('should render the filter container', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter {...defaultProps} />
        </ThemeProvider>
      </SettingsProvider>
    );

    const containers = screen.getAllByTestId('box');
    const filterContainer = containers.find((el) => el.style.textAlign === 'center');
    expect(filterContainer).toBeInTheDocument();
  });

  // Verifies that all options are rendered with correct display names and counts
  it('should render options with correct display names and counts', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter {...defaultProps} />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(screen.getByText('Option 1 (2)')).toBeInTheDocument();
    expect(screen.getByText('Option 2 (1)')).toBeInTheDocument();
    expect(screen.getAllByTestId('typography')).toHaveLength(2);
  });

  // Ensures the handleChange callback is called when an option is clicked
  it('should call onSelectIndex on option click', () => {
    const handleSelect = jest.fn();
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter {...defaultProps} onSelectIndex={handleSelect} />
        </ThemeProvider>
      </SettingsProvider>
    );

    const option2 = screen.getByText('Option 2 (1)');
    fireEvent.click(option2);
    expect(handleSelect).toHaveBeenCalledWith(1);
    expect(handleSelect).toHaveBeenCalledTimes(1);
  });

  // Verifies that onSelectIndex is called on Enter key press
  it('should call onSelectIndex on Enter key press', () => {
    const handleSelect = jest.fn();
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter {...defaultProps} onSelectIndex={handleSelect} />
        </ThemeProvider>
      </SettingsProvider>
    );

    const option2 = screen.getByText('Option 2 (1)');
    fireEvent.keyDown(option2, { key: 'Enter' });
    expect(handleSelect).toHaveBeenCalledWith(1);
    expect(handleSelect).toHaveBeenCalledTimes(2); // Expect 2 due to bubbling
  });

  // Checks if active styling is applied to the selected option
  it('should apply active styling to selected option', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter {...defaultProps} />
        </ThemeProvider>
      </SettingsProvider>
    );

    const activeOption = screen.getByText('Option 1 (2)');
    expect(activeOption).toHaveStyle('text-decoration: underline');
    expect(activeOption).toHaveStyle('color: #1976d2');

    const inactiveOption = screen.getByText('Option 2 (1)');
    expect(inactiveOption).toHaveStyle('text-decoration: none');
    expect(inactiveOption).toHaveStyle('color: #d3d3d3');
  });

  // Verifies that only the selected option is rendered when disabled
  it('should render only selected option when disabled', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter {...defaultProps} isDisabled />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.queryByText('Option 2 (1)')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('typography')).toHaveLength(1);
  });

  // Verifies that no dividers are rendered when hasDivider is false
  it('should not render dividers when hasDivider is false', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter {...defaultProps} hasDivider={false} />
        </ThemeProvider>
      </SettingsProvider>
    );

    const dividers = screen
      .getAllByTestId('box')
      .filter((el) => el.style.width === '1px' && !el.children.length);
    expect(dividers).toHaveLength(0);
  });

  // Checks if filterArray is used when numMatchingItems is not provided
  it('should use filterArray when numMatchingItems is not provided', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter
            {...defaultProps}
            numMatchingItems={undefined}
            filterArray={mockFilterArray}
          />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(screen.getByText('Option 1 (2)')).toBeInTheDocument();
    expect(screen.getByText('Option 2 (1)')).toBeInTheDocument();
  });

  // Ensures the component unmounts cleanly without throwing errors
  it('should unmount correctly without errors', () => {
    const { unmount } = render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter {...defaultProps} />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(() => unmount()).not.toThrow();
  });

  // Verifies that the component matches the snapshot
  it('should match snapshot', () => {
    const { asFragment } = render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <TabSwitchFilter {...defaultProps} />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(asFragment()).toMatchSnapshot();
  });
});
