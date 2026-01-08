import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import HeatMap from './HeatMap';
import { ThemeProvider, createTheme } from '@mui/material';
import { getTheme } from 'src/theme';

// Mock data
const mockColors = [
  { value: 1, code: '#FF0000' },
  { value: 2, code: '#00FF00' },
  { value: 3, code: '#0000FF' },
];

const mockColorFilterValues = [
  { label: 'Low', id: 'low', code: '#FF0000', value: [0, 1] },
  { label: 'Medium', id: 'medium', code: '#00FF00', value: [2, 2] },
  { label: 'High', id: 'high', code: '#0000FF', value: [3, 3] },
];

const mockTableHead = [
  { label: 'Category', labels: ['A', 'B', 'C'] },
  { label: 'Values', labels: ['1', '2', '3'] },
];

const mockTableRows = [
  { label: 'Row 1', values: [1, 2, 3] },
  { label: 'Row 2', values: [3, 2, 1] },
];

const theme = createTheme();

describe('HeatMap Component', () => {
  it('renders correctly with title', async () => {
    render(
      <ThemeProvider theme={getTheme}>
        <HeatMap
          title="Test HeatMap"
          colors={mockColors}
          colorFilterValues={mockColorFilterValues}
          tableHead={mockTableHead}
          tableRows={mockTableRows}
        />
      </ThemeProvider>
    );

    await waitFor(() => expect(screen.getByText('Test HeatMap')).toBeInTheDocument());
  });

  it('displays table headers correctly', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <HeatMap
          title="Test HeatMap"
          colors={mockColors}
          colorFilterValues={mockColorFilterValues}
          tableHead={mockTableHead}
          tableRows={mockTableRows}
        />
      </ThemeProvider>
    );

    expect(screen.getByRole('columnheader', { name: /category/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /values/i })).toBeInTheDocument();
  });
});
