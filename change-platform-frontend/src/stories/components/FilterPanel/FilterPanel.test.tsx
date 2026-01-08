import { render, screen, fireEvent } from '@testing-library/react';
// eslint-disable-next-line import/extensions
import FilterPanel from '@/stories/components/FilterPanel/FilterPanel';

// Mock the FilterPanelElement component
jest.mock('@/stories/components/FilterPanel/FilterPanelElement', () => ({
  __esModule: true,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ({ onSearch, onApply, onClear, onSelectChange, selected, list, isLoading }: any) => (
    <div data-testid="filter-panel">
      {isLoading ? <p data-testid="loading-text">Loading...</p> : null}
      <input data-testid="search-input" onChange={(e) => onSearch && onSearch(e)} />
      <button type="button" data-testid="apply-button" onClick={() => onApply(selected, list)}>
        Apply
      </button>
      <button type="button" data-testid="clear-button" onClick={() => onClear()}>
        Clear
      </button>
      {list.map((item: string) => (
        <label key={item} htmlFor={`checkbox-${item}`}>
          <input
            id={`checkbox-${item}`}
            type="checkbox"
            value={item}
            checked={selected.includes(item)}
            onChange={(e) => onSelectChange(e)}
          />
          {item}
        </label>
      ))}
    </div>
  ),
}));

describe('FilterPanel Component', () => {
  const mockOnApply = jest.fn();
  const defaultProps = {
    list: ['Apple', 'Banana', 'Cherry'],
    defaultSelected: ['Banana'],
    onApply: mockOnApply,
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders correctly with initial state', () => {
    render(<FilterPanel {...defaultProps} />);
    expect(screen.getByTestId('filter-panel')).toBeInTheDocument();
    expect(screen.getByLabelText('Apple')).not.toBeChecked();
    expect(screen.getByLabelText('Banana')).toBeChecked();
    expect(screen.getByLabelText('Cherry')).not.toBeChecked();
  });

  test('renders loading state before list is populated', () => {
    render(<FilterPanel list={[]} onApply={mockOnApply} />);
    expect(screen.getByTestId('loading-text')).toBeInTheDocument();
  });

  test('handles dynamic updates to defaultSelected', () => {
    const { rerender } = render(<FilterPanel {...defaultProps} />);
    expect(screen.getByLabelText('Banana')).toBeChecked();

    // Change defaultSelected dynamically
    rerender(<FilterPanel {...defaultProps} defaultSelected={['Apple', 'Cherry']} />);

    expect(screen.getByLabelText('Apple')).toBeChecked();
    expect(screen.getByLabelText('Cherry')).toBeChecked();
    expect(screen.getByLabelText('Banana')).not.toBeChecked();
  });

  test('handles selecting and deselecting checkboxes', () => {
    render(<FilterPanel {...defaultProps} />);

    const appleCheckbox = screen.getByLabelText('Apple');
    fireEvent.click(appleCheckbox);
    expect(appleCheckbox).toBeChecked();

    fireEvent.click(appleCheckbox);
    expect(appleCheckbox).not.toBeChecked();
  });

  test('filters list based on search input', () => {
    render(<FilterPanel {...defaultProps} />);

    const searchInput = screen.getByTestId('search-input');
    fireEvent.change(searchInput, { target: { value: 'Ap' } });

    expect(screen.getByLabelText('Apple')).toBeInTheDocument();
    expect(screen.queryByLabelText('Banana')).not.toBeInTheDocument();
  });

  test('does not filter list when search input is cleared', () => {
    render(<FilterPanel {...defaultProps} />);
    const searchInput = screen.getByTestId('search-input');

    fireEvent.change(searchInput, { target: { value: 'Ap' } });
    expect(screen.getByLabelText('Apple')).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '' } });
    expect(screen.getByLabelText('Apple')).toBeInTheDocument();
    expect(screen.getByLabelText('Banana')).toBeInTheDocument();
    expect(screen.getByLabelText('Cherry')).toBeInTheDocument();
  });

  test('calls onApply with selected values', () => {
    render(<FilterPanel {...defaultProps} />);

    fireEvent.click(screen.getByTestId('apply-button'));

    expect(mockOnApply).toHaveBeenCalledWith(['Banana'], ['Apple', 'Banana', 'Cherry']);
  });

  test('clears selected values when clicking Clear', () => {
    render(<FilterPanel {...defaultProps} />);

    fireEvent.click(screen.getByTestId('clear-button'));

    expect(screen.getByLabelText('Banana')).not.toBeChecked();
  });

  test('handles edge cases in search filtering', () => {
    render(<FilterPanel {...defaultProps} />);
    const searchInput = screen.getByTestId('search-input');

    fireEvent.change(searchInput, { target: { value: 'Xyz' } });
    expect(screen.queryByLabelText('Apple')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Banana')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Cherry')).not.toBeInTheDocument();
  });
});
