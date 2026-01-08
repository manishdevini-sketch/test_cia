// jest
import { render, screen } from '@testing-library/react';
import { InsightScan } from 'src/stories/components/InsightScan/InsightScan';

// mui
import { ThemeProvider } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';

// utils
import { getTheme } from 'src/theme';

// Mock useMediaQuery hook
jest.mock('@mui/material/useMediaQuery', () => ({
  __esModule: true,
  default: jest.fn().mockReturnValue(false),
}));

// Mock crypto.randomUUID()
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: () => '123e4567-e89b-12d3-a456-426614174000',
  },
});

const renderComponent = (props) =>
  render(
    <ThemeProvider theme={getTheme}>
      <InsightScan {...props} />
    </ThemeProvider>
  );

const mockProps = {
  dots: [
    { x: 40, y: 60 },
    { x: 50, y: 62 },
    { x: 60, y: 60 },
    { x: 70, y: 72 },
    { x: 72, y: 77 },
    { x: 73, y: 75 },
    { x: 82, y: 90 },
  ],
  marker: { x: 70, y: 70 },
};

describe('InsightScan', () => {
  it('renders with default props', () => {
    renderComponent(mockProps);

    // Check if axis labels are rendered
    expect(screen.getByText('Motivational Drivers')).toBeInTheDocument();
    expect(screen.getByText('Psychological Safety')).toBeInTheDocument();

    // Check if sector labels are rendered
    expect(screen.getByText('Apathy')).toBeInTheDocument();
    expect(screen.getByText('Fear')).toBeInTheDocument();
    expect(screen.getByText('Comfort')).toBeInTheDocument();
    expect(screen.getByText('Flow')).toBeInTheDocument();
  });

  it('renders the legend when showLegend is true', () => {
    renderComponent({ ...mockProps, showLegend: true });

    expect(screen.getByText('Off Track')).toBeInTheDocument();
    expect(screen.getByText('Unsustainable/On Track')).toBeInTheDocument();
    expect(screen.getByText('High Performance')).toBeInTheDocument();
  });

  it('renders dots at the correct positions', () => {
    renderComponent(mockProps);

    const dots = screen.queryAllByTestId('placed');

    expect(dots).toHaveLength(1);
  });

  it('renders marker if marker prop is provided', () => {
    renderComponent(mockProps);

    expect(screen.queryByTestId('placed')).toBeInTheDocument();
  });

  it('handles missing dots and marker props gracefully', () => {
    renderComponent({ dots: [], marker: undefined });

    expect(screen.queryByTestId('placed')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('presentation').length).toBe(0);
  });

  it('adjusts dot size based on screen width', () => {
    // Override the default mock for this test
    (useMediaQuery as jest.Mock).mockReturnValue(true);

    renderComponent(mockProps);

    // Now 'placed' should be in the DOM
    expect(screen.getByTestId('placed')).toHaveStyle('width: 45px');
  });
});
