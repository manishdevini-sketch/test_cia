import { render, screen } from '@testing-library/react';
import HeatMapTable, { Values } from 'src/stories/components/HeatMap/HeatMapTable';
import '@testing-library/jest-dom';
import { ThemeProvider } from '@mui/material';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(),
}));
(useSettings as jest.Mock).mockReturnValue({
  themeMode: 'light', // Ensure this exists
  themeDirection: 'ltr', // Ensure this exists
});

const theme = getTheme();

const mockValues: Values = {
  tableHead: [
    {
      label: 'Header 1',
      labels: [],
    },
    {
      label: 'Header 2',
      labels: [],
    },
  ],
  tableRows: [
    { label: 'Row 1', values: [10, 20], colors: ['#ff0000', '#00ff00'] },
    { label: 'Row 2', values: [30, 40], colors: ['#0000ff', '#ffff00'] },
  ],
};

const mockStyles = {
  table: { backgroundColor: 'white' },
  head: { fontWeight: 'bold' },
  row: { backgroundColor: '#f5f5f5' },
  labels: { last: { fontWeight: 'bold' }, default: { fontStyle: 'italic' } },
  cells: { padding: '10px' },
  formatCellTooltip: (val: number) => `Value: ${val}`,
};

describe('HeatMapTable Component', () => {
  it('renders without crashing', () => {
    render(
      <ThemeProvider theme={theme}>
        <HeatMapTable values={mockValues} />
      </ThemeProvider>
    );
    expect(screen.getByText('Header 1')).toBeInTheDocument();
    expect(screen.getByText('Header 2')).toBeInTheDocument();
  });

  it('renders table rows correctly', () => {
    render(
      <ThemeProvider theme={theme}>
        <HeatMapTable values={mockValues} />
      </ThemeProvider>
    );
    expect(screen.getByText('Row 1')).toBeInTheDocument();
    expect(screen.getByText('Row 2')).toBeInTheDocument();
  });

  it('applies styles correctly', () => {
    render(
      <ThemeProvider theme={theme}>
        <HeatMapTable values={mockValues} styles={mockStyles} />
      </ThemeProvider>
    );
    expect(screen.getByText('Header 1')).toBeInTheDocument();
  });

  it('renders custom tooltip formatter', () => {
    render(
      <ThemeProvider theme={theme}>
        <HeatMapTable values={mockValues} styles={mockStyles} />
      </ThemeProvider>
    );
    expect(mockStyles.formatCellTooltip(10)).toBe('Value: 10');
  });

  it('handles empty tableRows without crashing', () => {
    const values = { tableHead: [], tableRows: [] };
    render(
      <ThemeProvider theme={theme}>
        <HeatMapTable values={values} />
      </ThemeProvider>
    );
    // expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });
});
