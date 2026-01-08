import { render, screen, fireEvent } from '@testing-library/react';
import CheckboxList from 'src/stories/components/CheckboxList/CheckboxList';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';

// Mock Iconify and RoundedButton components
jest.mock('src/stories/components/Iconify', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Iconify: ({ icon, width, height }: any) => (
    <div data-testid="iconify" data-icon={icon} style={{ width, height }}>
      Icon
    </div>
  ),
}));

jest.mock('src/stories/components/Button', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  RoundedButton: ({ text, handleClick }: any) => (
    // eslint-disable-next-line react/button-has-type
    <button data-testid="rounded-button" onClick={handleClick}>
      {text || 'Save'}
    </button>
  ),
}));

describe('CheckboxList Component', () => {
  const mockHandleButtonClick = jest.fn();
  const mockHandleCheckboxClick = jest.fn();
  const nameMapping = {
    key1: 'Option 1',
    key2: 'Option 2',
    key3: 'Option 3',
  };
  const checked = ['key1'];

  const theme = createTheme({
    typography: {
      checkboxTitle: { fontSize: '1.5rem' },
      checkboxSubtitle: { fontSize: '1rem' },
    },
    palette: { grey: { 750: '#666' } },
  });

  const renderComponent = (props = {}) =>
    render(
      <ThemeProvider theme={theme}>
        <CheckboxList
          title="Test Title"
          subtitle="Test Subtitle"
          nameMapping={nameMapping}
          checked={checked}
          handleButtonClick={mockHandleButtonClick}
          handleCheckboxClick={mockHandleCheckboxClick}
          {...props}
        />
      </ThemeProvider>
    );

  beforeEach(() => jest.clearAllMocks());

  it('renders title and subtitle', () => {
    renderComponent();
    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Subtitle')).toBeInTheDocument();
  });

  it('renders all checkboxes with correct labels', () => {
    renderComponent();
    Object.values(nameMapping).forEach((label) => {
      const optionElement = screen.getByText(label);
      expect(optionElement).toBeInTheDocument();
    });
  });

  it('checks the correct checkboxes', () => {
    renderComponent();

    const option1 = screen
      .getByText('Option 1')
      .closest('div')
      ?.querySelector('input') as HTMLInputElement;
    const option2 = screen
      .getByText('Option 2')
      .closest('div')
      ?.querySelector('input') as HTMLInputElement;
    const option3 = screen
      .getByText('Option 3')
      .closest('div')
      ?.querySelector('input') as HTMLInputElement;

    expect(option1).toBeChecked();
    expect(option2).not.toBeChecked();
    expect(option3).not.toBeChecked();
  });

  it('calls handleCheckboxClick when a checkbox is clicked', () => {
    renderComponent();

    const option2 = screen
      .getByText('Option 2')
      .closest('div')
      ?.querySelector('input') as HTMLInputElement;

    fireEvent.click(option2);

    expect(mockHandleCheckboxClick).toHaveBeenCalledWith('key2');
  });

  it('renders Iconify icon', () => {
    renderComponent();
    const icon = screen.getByTestId('iconify');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('data-icon', 'material-symbols:tune');
  });

  it('renders Save button and handles button click', () => {
    renderComponent();
    const button = screen.getByTestId('rounded-button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Save');
    fireEvent.click(button);
    expect(mockHandleButtonClick).toHaveBeenCalled();
  });

  it('applies additional styles via sx prop', () => {
    const { container } = renderComponent({ sx: { bgcolor: 'red' } });
    expect(container.firstChild).toHaveStyle({ backgroundColor: 'red' });
  });

  it('renders correct number of columns when numColumns prop is passed', () => {
    const { container } = renderComponent({ numColumns: 3 });
    const gridItems = container.querySelectorAll('[class*=MuiGrid-item]');
    expect(gridItems.length).toBe(Object.keys(nameMapping).length);
  });
});
