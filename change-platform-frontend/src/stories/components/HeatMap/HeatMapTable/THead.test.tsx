import { render, screen, fireEvent } from '@testing-library/react';
import THead, { ITHead } from 'src/stories/components/HeatMap/HeatMapTable/THead';
import { ThemeProvider } from '@mui/material/styles';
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

describe('THead Component', () => {
  const mockOnClick = jest.fn();

  const values: ITHead[] = [
    {
      label: 'Category',
      labels: ['Label 1', 'Label 2', 'Label 3'],
      tooltip: 'Sort by Category',
      onLabelClick: mockOnClick,
    },
    {
      label: 'Score',
      labels: ['Low', 'Medium', 'High'],
    },
  ];

  const defaultProps = {
    values,
    sortIconColors: ['#000'],
    numberOfCols: 6,
  };

  const renderComponent = (props = {}) =>
    render(
      <ThemeProvider theme={theme}>
        <table>
          <THead {...defaultProps} {...props} />
        </table>
      </ThemeProvider>
    );

  test('renders THead with correct labels', () => {
    renderComponent();
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Score')).toBeInTheDocument();
    expect(screen.getByText('Label 1')).toBeInTheDocument();
    expect(screen.getByText('Label 2')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  test('renders SortIcon when onLabelClick is provided', () => {
    renderComponent();
    const iconButton = screen.getByRole('button');
    expect(iconButton).toBeInTheDocument();
  });

  test('calls onLabelClick when SortIcon is clicked', () => {
    renderComponent();
    const iconButton = screen.getByRole('button');
    fireEvent.click(iconButton);
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  test('renders tooltip when hovering over SortIcon', async () => {
    renderComponent();
    const iconButton = screen.getByRole('button');
    fireEvent.mouseOver(iconButton);
    expect(await screen.findByText('Sort by Category')).toBeInTheDocument();
  });

  test('renders correctly without onLabelClick', () => {
    const newValues = [{ label: 'No Click', labels: ['A', 'B', 'C'] }];
    renderComponent({ values: newValues });
    expect(screen.getByText('No Click')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('ensures correct number of columns is assigned', () => {
    renderComponent();
    const tableCells = screen.getAllByRole('columnheader');
    expect(tableCells.length).toBeGreaterThan(3); // Ensures multiple labels are rendered
  });
});
